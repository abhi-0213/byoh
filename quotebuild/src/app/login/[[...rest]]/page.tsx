import { FileText } from "lucide-react";
import { LoginCard } from "./login-card";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-muted/40 px-4 py-12">
      <div className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <FileText className="size-4.5" />
        </span>
        QuoteBuild
      </div>
      <LoginCard />
      <p className="max-w-xs text-center text-xs text-muted-foreground">
        Quotations, customers, and payments for contractors and service
        businesses across India.
      </p>
    </div>
  );
}
