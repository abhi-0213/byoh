import { cn } from "@/lib/utils";

const variants = {
  default: "bg-[var(--primary-muted)] text-[var(--primary)] border-[var(--primary)]/20",
  success: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  warning: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20",
  danger: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/20",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: keyof typeof variants }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
