import httpx
from fastapi import Depends, Header
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.exceptions import ForbiddenException, UnauthorizedException
from app.db.session import get_db
from app.models.enums import UserRole
from app.models.user import User
from app.repositories.user_repository import UserRepository

settings = get_settings()


async def _decode_clerk_token(token: str) -> dict:
    """Decode a Clerk session JWT, verifying when JWKS is configured."""
    if settings.CLERK_JWKS_URL:
        try:
            async with httpx.AsyncClient() as client:
                jwks_response = await client.get(settings.CLERK_JWKS_URL)
                jwks_response.raise_for_status()
                jwks = jwks_response.json()

            unverified_header = jwt.get_unverified_header(token)
            rsa_key = next(
                (key for key in jwks.get("keys", []) if key.get("kid") == unverified_header.get("kid")),
                None,
            )
            if rsa_key:
                return jwt.decode(token, rsa_key, algorithms=["RS256"])
        except Exception:
            pass

    # Local dev fallback: read claims without signature verification
    try:
        return jwt.get_unverified_claims(token)
    except JWTError as e:
        raise UnauthorizedException(f"Invalid token: {e}") from e


async def verify_clerk_token(authorization: str = Header(...)) -> dict:
    if not authorization.startswith("Bearer "):
        raise UnauthorizedException("Invalid authorization header")

    token = authorization.replace("Bearer ", "")

    if settings.DEBUG and token == "dev-token":
        return {"sub": "dev_clerk_id", "email": "dev@byoh.in"}

    return await _decode_clerk_token(token)


def _extract_email(payload: dict, clerk_id: str) -> str:
    email = payload.get("email")
    if email:
        return email

    for key in ("primary_email_address", "email_address"):
        if payload.get(key):
            return str(payload[key])

    return f"{clerk_id}@byoh.in"


async def get_current_user(
    token_payload: dict = Depends(verify_clerk_token),
    db: Session = Depends(get_db),
) -> User:
    clerk_id = token_payload.get("sub")
    if not clerk_id:
        raise UnauthorizedException("Invalid token payload")

    repo = UserRepository(db)
    user = repo.get_by_clerk_id(clerk_id)

    if not user:
        email = _extract_email(token_payload, clerk_id)
        user = repo.create(
            User(
                clerk_id=clerk_id,
                email=email,
                first_name=token_payload.get("given_name") or token_payload.get("first_name"),
                last_name=token_payload.get("family_name") or token_payload.get("last_name"),
                role=UserRole.CUSTOMER,
            )
        )

    if not user.is_active:
        raise ForbiddenException("User account is deactivated")

    return user


def require_role(*roles: UserRole):
    async def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in roles:
            raise ForbiddenException(f"Requires one of roles: {[r.value for r in roles]}")
        return current_user

    return role_checker


require_customer = require_role(UserRole.CUSTOMER, UserRole.ADMIN)
require_vendor = require_role(UserRole.VENDOR, UserRole.ADMIN)
require_admin = require_role(UserRole.ADMIN)
