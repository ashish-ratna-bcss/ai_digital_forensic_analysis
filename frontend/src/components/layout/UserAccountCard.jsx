import { LogOut } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { getSession, logout } from "@/lib/auth"
import { cn } from "@/lib/utils"

export function UserAccountCard({ collapsed = false }) {
  const navigate = useNavigate()
  const session = getSession()
  const displayName = session?.displayName || "Forensic Admin"
  const role = session?.role || "Digital Forensic Examiner"
  const letter = displayName.trim().charAt(0).toUpperCase() || "F"

  function handleLogout() {
    logout()
    navigate("/", { replace: true })
  }

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-1.5">
        <div
          className="flex size-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#e8c872,#b8902e)] text-sm font-bold text-[#1a1204] shadow-[0_8px_18px_rgba(184,144,46,0.28)]"
          title={displayName}
        >
          {letter}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70 transition hover:bg-white/10 hover:text-white"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/12 bg-[linear-gradient(160deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(232,200,114,0.55)] to-transparent"
        aria-hidden="true"
      />

      <div className="relative flex items-center gap-2.5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#e8c872,#b8902e)] text-sm font-bold text-[#1a1204] shadow-[0_8px_18px_rgba(184,144,46,0.28)]">
          {letter}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-white">{displayName}</p>
          <p className="truncate text-[11px] text-white/50">{role}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-lg",
            "border border-white/10 bg-white/[0.04] text-white/65 transition",
            "hover:border-white/20 hover:bg-white/10 hover:text-white"
          )}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  )
}
