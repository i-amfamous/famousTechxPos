import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { LuArrowRight, LuCheck, LuMonitorSmartphone, LuShieldCheck } from "react-icons/lu";
import { Logo } from "@/components/layout/AppLayout";
import { cn } from "@/lib/format";

/**
 * Shared visual language for every sign-in surface: the till lock screen,
 * back-office auth pages and the first-load/boot loader.
 */
export function AuthBackdrop({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("auth-scene relative isolate flex min-h-screen flex-col bg-ink-50 text-ink-900 min-h-dvh", className)}>
      <div className="relative z-10 flex flex-1">{children}</div>
    </div>
  );
}

export function AuthBrandHeader({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Logo className={cn("shrink-0", compact ? "size-9 text-sm" : "size-10 text-base")} />
      <div>
        <p className={cn("font-bold tracking-tight text-ink-900", compact ? "text-sm" : "text-base")}>Famous TechX</p>
        <p className="text-xs text-ink-500">Point of Sale</p>
      </div>
    </div>
  );
}

/** Crisp white surface used on top of the neutral auth backdrop. */
export function AuthCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("auth-card relative w-full min-w-0 overflow-hidden rounded-2xl border border-ink-200 bg-white p-6 shadow-card sm:p-8", className)}>
      {children}
    </div>
  );
}

/** Compact progress rail for PIN setup and onboarding. */
export function AuthStepper({ steps, active, className }: { steps: string[]; active: number; className?: string }) {
  return (
    <ol className={cn("flex items-center gap-2", className)} aria-label="Progress">
      {steps.map((label, i) => {
        const done = i < active;
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-all duration-300",
                done && "bg-emerald-600 text-white",
                i === active && "bg-brand-600 text-white shadow-[0_0_0_4px_rgba(244,123,22,0.16)]",
                i > active && "bg-ink-100 text-ink-400",
              )}
              aria-current={i === active ? "step" : undefined}
            >
              {done ? <LuCheck className="size-4" /> : i + 1}
            </span>
            <span className={cn("hidden truncate text-xs sm:block", i === active ? "font-semibold text-ink-900" : "text-ink-500")}>{label}</span>
            {i < steps.length - 1 && <span className={cn("h-px flex-1", done ? "bg-emerald-300" : "bg-ink-200")} />}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Branded loader used while auth resolves, a login is submitted, or a till is handed over.
 * `overlay` keeps the current screen visible behind a soft blur for in-flow transitions.
 */
export function AuthLoader({
  label = "Preparing workspace...",
  note = "Famous TechX POS",
  overlay = false,
}: {
  label?: string;
  note?: string;
  overlay?: boolean;
}) {
  const content = (
    <div className="flex flex-col items-center rounded-2xl border border-ink-200 bg-white px-10 py-9 text-center shadow-card" role="status" aria-live="polite">
      <div className="relative mb-5">
        <Logo className="size-14 rounded-xl text-xl" />
      </div>
      <p className="text-base font-semibold tracking-tight text-ink-900">{label}</p>
      <p className="mt-1 text-[13px] text-ink-500">{note}</p>
      <div className="mt-5 h-1 w-40 overflow-hidden rounded-full bg-ink-100">
        <span className="auth-progress block h-full w-1/3 rounded-full bg-brand-600" />
      </div>
    </div>
  );

  if (overlay) {
    return <div className="absolute inset-0 z-50 flex items-center justify-center bg-ink-50/85 p-6 backdrop-blur-sm">{content}</div>;
  }
  return (
    <AuthBackdrop>
      <div className="flex w-full items-center justify-center p-6">{content}</div>
    </AuthBackdrop>
  );
}

/** Small "we're on a till" shortcut used on the back-office panels. */
export function TillShortcut() {
  return (
    <Link
      to="/pos/lock"
      className="inline-flex items-center gap-2 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:border-brand-300 hover:text-brand-600"
    >
      <LuMonitorSmartphone className="size-3.5" /> Till mode <LuArrowRight className="size-3.5" />
    </Link>
  );
}

export function SecurityBadge({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        dark ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-emerald-200 bg-emerald-50 text-emerald-700",
      )}
    >
      <LuShieldCheck className="size-3.5" /> Secure access
    </span>
  );
}
