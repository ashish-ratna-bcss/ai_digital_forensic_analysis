import { useId } from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

export function EagleCheckbox({
  id,
  checked = false,
  onChange,
  label,
  className,
  ...props
}) {
  const generatedId = useId()
  const checkboxId = id || generatedId

  return (
    <label
      htmlFor={checkboxId}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2.5 text-sm text-white/85 select-none",
        className
      )}
    >
      <span className="relative inline-flex size-[18px] shrink-0 items-center justify-center">
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer absolute inset-0 z-10 cursor-pointer opacity-0"
          {...props}
        />
        <span
          className={cn(
            "flex size-[18px] items-center justify-center rounded-[4px] border transition",
            checked
              ? "border-[var(--eagle-gold-500)] bg-[var(--eagle-gold-500)]"
              : "border-white/35 bg-transparent"
          )}
        >
          {checked ? (
            <Check className="size-3 text-white" strokeWidth={3} aria-hidden="true" />
          ) : null}
        </span>
      </span>
      {label}
    </label>
  )
}
