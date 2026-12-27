import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/format";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "dangerGhost" | "success" | "checkout" | "outline" | "accent" | "onDark" | "cash" | "momo" | "card" | "bank";
type Size = "sm" | "md" | "lg" | "xl";

const variants: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 active:scale-[.99] disabled:bg-brand-300",
  secondary: "bg-white text-ink-900 border border-ink-200 hover:bg-ink-50 hover:border-ink-300 disabled:text-ink-400 disabled:bg-ink-50",
  outline: "bg-transparent text-brand-600 border border-brand-300 hover:bg-brand-50 hover:border-brand-400",
  ghost: "bg-transparent text-ink-600 hover:bg-ink-100 hover:text-ink-900",
  danger: "bg-red-600 text-white hover:bg-red-700 active:scale-[.99] disabled:bg-red-300",
  dangerGhost: "bg-transparent text-red-600 hover:bg-red-50",
  accent: "bg-brand-600 text-white hover:bg-brand-700 active:scale-[.99]",
  onDark: "bg-transparent text-ink-600 hover:bg-ink-100 hover:text-ink-900",
  success: "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[.99] disabled:bg-emerald-300",
  checkout: "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[.99] disabled:bg-emerald-300",
  cash: "bg-cash text-white hover:bg-emerald-700 active:scale-[.99] disabled:bg-cash/40",
  momo: "bg-momo text-ink-900 hover:bg-[#f0bf00] active:scale-[.99] disabled:bg-momo/40 disabled:text-ink-500",
  card: "bg-card text-white hover:bg-blue-600 active:scale-[.99] disabled:bg-card/40",
  bank: "bg-bank text-white hover:bg-teal-700 active:scale-[.99] disabled:bg-bank/40",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-12 px-5 text-base gap-2 rounded-xl",
  xl: "h-16 px-6 text-lg gap-3 rounded-2xl",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  loading?: boolean;
  block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", icon, iconRight, loading, block, className, children, disabled, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-all duration-150 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        block && "w-full",
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      {children}
      {iconRight}
    </button>
  );
});

export function IconButton({ label, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn("inline-flex size-9 items-center justify-center rounded-lg text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900 active:bg-ink-200/70", className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn("size-4 animate-spin", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
