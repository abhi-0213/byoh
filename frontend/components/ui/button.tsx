import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--primary)] text-white shadow-[var(--shadow-md)] hover:opacity-90 active:scale-[0.98]",
        secondary:
          "border border-[var(--border)] bg-[var(--card-solid)] text-[var(--foreground)] hover:bg-[var(--muted-bg)]",
        outline:
          "border border-[var(--primary)]/30 bg-transparent text-[var(--primary)] hover:bg-[var(--primary-muted)]",
        ghost: "hover:bg-[var(--muted-bg)] text-[var(--muted)] hover:text-[var(--foreground)]",
        destructive: "bg-[var(--danger)] text-white hover:opacity-90",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 rounded-lg px-3.5 text-xs",
        lg: "h-12 rounded-xl px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { buttonVariants };
