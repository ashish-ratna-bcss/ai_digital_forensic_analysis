import { cn } from "@/lib/utils"

export function EagleGlassCard({ className, children, as: Comp = "div", ...props }) {
  return (
    <Comp
      className={cn(
        "w-full rounded-2xl border border-white/20",
        "bg-[rgba(10,24,48,0.62)] p-5 shadow-[0_24px_80px_rgba(3,12,28,0.5)]",
        "backdrop-blur-2xl sm:rounded-[1.35rem] sm:p-7 md:p-8",
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}
