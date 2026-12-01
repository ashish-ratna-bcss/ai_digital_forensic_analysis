import { cn } from "@/lib/utils"

export function EagleButton({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  disabled,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        "inline-flex w-full items-center justify-center gap-2 rounded-full font-semibold transition",
        "disabled:cursor-not-allowed disabled:opacity-65",
        size === "md" && "h-12 px-5 text-sm",
        size === "lg" && "h-14 px-6 text-base",
        variant === "primary" &&
          "border border-[#f0d78a]/35 bg-[linear-gradient(90deg,#f0d36a_0%,#e8a53a_48%,#d97706_100%)] text-[#1a1204] shadow-[0_12px_28px_rgba(217,119,6,0.35)] hover:brightness-105 active:translate-y-px",
        variant === "ghost" &&
          "border border-white/15 bg-white/5 text-white hover:bg-white/10",
        variant === "link" &&
          "h-auto w-auto rounded-none border-0 bg-transparent p-0 text-sm font-medium text-[var(--eagle-gold-400)] shadow-none hover:text-[var(--eagle-gold-300)]",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
