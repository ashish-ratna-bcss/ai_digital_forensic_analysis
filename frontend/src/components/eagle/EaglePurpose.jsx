import { Binary, Fingerprint, HardDrive, Scale } from "lucide-react"
import { cn } from "@/lib/utils"

const DEFAULT_ITEMS = [
  {
    icon: HardDrive,
    title: "Digital evidence intake",
    text: "Receive and register devices, media, and seized digital artefacts for forensic examination.",
  },
  {
    icon: Binary,
    title: "AI forensic analysis",
    text: "Run assisted analysis on files, images, videos, and device extracts with audit-ready outputs.",
  },
  {
    icon: Fingerprint,
    title: "Chain of custody",
    text: "Preserve integrity logs, examiner actions, and transfer history for every case exhibit.",
  },
  {
    icon: Scale,
    title: "Investigation reporting",
    text: "Prepare structured forensic findings for Eagle Force Digital Forensic Department use.",
  },
]

export function EaglePurpose({
  eyebrow = "Digital Forensic Department",
  title = "AI Digital Forensic Analysis",
  description = "Secure departmental portal for Telangana Eagle Force Digital Forensic teams to manage evidence, run AI-assisted analysis, and produce investigation-ready reports.",
  items = DEFAULT_ITEMS,
  className,
}) {
  return (
    <div className={cn("w-full max-w-xl", className)}>
      <p className="text-[10px] font-semibold tracking-[0.2em] text-[var(--eagle-gold-400)] uppercase sm:text-xs">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-display text-[1.75rem] leading-[1.1] font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] xl:text-[3.1rem]">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-white/75 sm:mt-3 sm:text-base">
        {description}
      </p>

      {/* Mobile: compact 2-col titles. Desktop: detailed list */}
      <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-3 lg:hidden">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <li
              key={item.title}
              className="rounded-2xl border border-white/12 bg-white/5 px-3 py-2.5 backdrop-blur-sm"
            >
              <span className="mb-1.5 flex size-7 items-center justify-center rounded-full border border-[var(--eagle-gold-400)]/35 bg-[var(--eagle-gold-400)]/10">
                <Icon
                  className="size-3.5 text-[var(--eagle-gold-400)]"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
              </span>
              <p className="text-xs font-semibold leading-snug text-white">{item.title}</p>
            </li>
          )
        })}
      </ul>

      <ul className="mt-6 hidden grid-cols-1 gap-3.5 lg:grid">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.title} className="flex gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--eagle-gold-400)]/35 bg-[var(--eagle-gold-400)]/10">
                <Icon
                  className="size-4 text-[var(--eagle-gold-400)]"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <p className="mt-0.5 text-sm leading-snug text-white/65">{item.text}</p>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="mt-4 h-px w-20 bg-gradient-to-r from-[var(--eagle-gold-400)] to-transparent sm:mt-5 sm:w-24 lg:mt-6" />
      <p className="mt-2.5 text-[10px] tracking-[0.16em] text-white/45 uppercase sm:mt-3 sm:text-[11px]">
        Telangana Eagle Force · Satyameva Jayate
      </p>
    </div>
  )
}
