import { forwardRef, useId } from "react"
import { cn } from "@/lib/utils"

export const EagleInput = forwardRef(function EagleInput(
  {
    id,
    label,
    icon: Icon,
    trailing,
    className,
    inputClassName,
    type = "text",
    error,
    ...props
  },
  ref
) {
  const generatedId = useId()
  const inputId = id || generatedId

  return (
    <div className={cn("w-full", className)}>
      {label ? (
        <label
          htmlFor={inputId}
          className="mb-2 block text-sm font-medium text-white/92"
        >
          {label}
        </label>
      ) : null}

      <div className="relative">
        {Icon ? (
          <Icon
            className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-[var(--eagle-gold-400)]"
            strokeWidth={1.85}
            aria-hidden="true"
          />
        ) : null}

        <input
          ref={ref}
          id={inputId}
          type={type}
          className={cn(
            "h-12 w-full rounded-full border-0 bg-[var(--eagle-field)] text-sm font-medium text-[var(--eagle-field-text)]",
            "outline-none transition placeholder:font-normal placeholder:text-[var(--eagle-field-muted)]",
            "focus:ring-2 focus:ring-[var(--eagle-gold-400)]/45",
            Icon ? "pl-11" : "pl-4",
            trailing ? "pr-11" : "pr-4",
            error && "ring-2 ring-red-400/70",
            inputClassName
          )}
          {...props}
        />

        {trailing ? (
          <div className="absolute top-1/2 right-2.5 -translate-y-1/2">{trailing}</div>
        ) : null}
      </div>

      {error ? <p className="mt-1.5 text-xs text-red-200">{error}</p> : null}
    </div>
  )
})
