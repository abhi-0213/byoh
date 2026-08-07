/** Reliable navigation after project creation (avoids client-router drops to /home). */
export function redirectAfterProjectCreate(
  projectId: number,
  meta: Record<string, unknown>
): void {
  sessionStorage.setItem(`byoh-project-meta-${projectId}`, JSON.stringify(meta));
  const url = `/projects/summary/${projectId}`;
  window.location.assign(url);
}
