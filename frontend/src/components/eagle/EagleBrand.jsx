import { cn } from "@/lib/utils"

export function EagleBrand({
  size = "md",
  showSubtitle = true,
  className,
  logoClassName,
}) {
  const logoSize =
    size === "lg" ? "h-24 w-24" : size === "sm" ? "h-10 w-10" : "h-12 w-12"
  const titleSize =
    size === "lg" ? "text-4xl sm:text-5xl" : size === "sm" ? "text-lg" : "text-xl"

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <img
        src="/eagle-force-logo.png"
        alt="Telangana Eagle Force"
        className={cn(
          "object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)]",
          logoSize,
          logoClassName
        )}
      />
      <div>
        <p className={cn("font-display font-semibold tracking-[0.04em] text-white", titleSize)}>
          Eagle Force
        </p>
        {showSubtitle ? (
          <p className="text-[10px] font-medium tracking-[0.14em] text-white/65 uppercase sm:text-[11px]">
            Digital Forensic Department
          </p>
        ) : null}
      </div>
    </div>
  )
}

export function EagleCrest({ className, size = "lg" }) {
  const dim = size === "xl" ? "h-28 w-28" : size === "md" ? "h-16 w-16" : "h-24 w-24"

  return (
    <img
      src="/eagle-force-logo.png"
      alt=""
      aria-hidden="true"
      className={cn(
        "object-contain drop-shadow-[0_16px_40px_rgba(0,0,0,0.5)]",
        dim,
        className
      )}
    />
  )
}
