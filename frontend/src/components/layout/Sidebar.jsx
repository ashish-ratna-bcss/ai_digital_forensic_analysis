import { NavLink } from "react-router-dom"
import {
  BriefcaseBusiness,
  FileSearch,
  LayoutDashboard,
  PanelLeftClose,
  Upload,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { UserAccountCard } from "@/components/layout/UserAccountCard"

const NAV_ITEMS = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/upload", label: "Upload", icon: Upload },
  { to: "/app/jobs", label: "Job status", icon: BriefcaseBusiness },
  { to: "/app/results", label: "Results", icon: FileSearch },
]

export function Sidebar({
  mobileOpen = false,
  collapsed = false,
  onCloseMobile,
  onToggleCollapse,
}) {
  const showLabels = !collapsed

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-[#040e1e]/55 backdrop-blur-sm transition lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-dvh shrink-0 flex-col overflow-hidden text-white transition-[width] duration-300 lg:static lg:z-auto lg:border-r lg:border-slate-200",
          "bg-[linear-gradient(180deg,#07182e_0%,#061427_48%,#05101f_100%)]",
          "w-[min(86vw,280px)]",
          collapsed ? "lg:!w-[76px]" : "lg:!w-[260px]",
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(232,200,114,0.14),transparent_55%)]" />
          <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.65)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.65)_1px,transparent_1px)] [background-size:22px_22px]" />
          <div className="absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(232,200,114,0.16),transparent_70%)]" />
          <img
            src="/eagle-force-logo.png"
            alt=""
            className="absolute right-[-28px] bottom-28 h-40 w-40 object-contain opacity-[0.06]"
          />
        </div>

        <div
          className={cn(
            "relative z-10 flex h-16 shrink-0 items-center border-b border-white/10",
            collapsed ? "justify-center px-2" : "justify-between gap-2 px-3.5"
          )}
        >
          {showLabels ? (
            <>
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-[rgba(232,200,114,0.28)] bg-[linear-gradient(160deg,rgba(232,200,114,0.18),rgba(255,255,255,0.04))] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <img
                    src="/eagle-force-logo.png"
                    alt="Eagle Force"
                    className="h-8 w-8 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-[14px] font-semibold tracking-wide">
                    Eagle Force
                  </p>
                  <p className="truncate text-[10px] font-semibold tracking-[0.16em] text-[var(--eagle-gold-400)] uppercase">
                    Digital Forensic
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onToggleCollapse?.()
                }}
                className="hidden size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 transition hover:border-white/20 hover:bg-white/10 hover:text-white lg:inline-flex"
                aria-label="Collapse sidebar"
                title="Collapse"
              >
                <PanelLeftClose className="size-4" strokeWidth={1.9} />
              </button>

              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onToggleCollapse?.()
              }}
              className="inline-flex size-11 items-center justify-center rounded-xl border border-[rgba(232,200,114,0.28)] bg-[linear-gradient(160deg,rgba(232,200,114,0.18),rgba(255,255,255,0.04))] transition hover:border-[rgba(232,200,114,0.45)] hover:bg-[rgba(232,200,114,0.22)]"
              aria-label="Expand sidebar"
              title="Expand"
            >
              <img
                src="/eagle-force-logo.png"
                alt="Eagle Force"
                className="h-8 w-8 object-contain"
              />
            </button>
          )}
        </div>

        <nav className="relative z-10 flex-1 overflow-y-auto px-2.5 py-3">
          <div className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    cn(
                      "group relative flex h-10 w-full items-center rounded-lg text-[13px] font-medium transition-colors",
                      collapsed ? "justify-center px-2" : "gap-3 px-3",
                      isActive
                        ? "bg-[rgba(232,200,114,0.16)] font-semibold text-[var(--eagle-gold-300)]"
                        : "text-white/70 hover:bg-white/[0.06] hover:text-white"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive ? (
                        <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-[var(--eagle-gold-400)]" />
                      ) : null}
                      <Icon
                        className={cn(
                          "size-[18px] shrink-0",
                          isActive
                            ? "text-[var(--eagle-gold-400)]"
                            : "text-white/55 group-hover:text-white"
                        )}
                        strokeWidth={1.9}
                      />
                      {showLabels ? <span className="truncate">{item.label}</span> : null}
                    </>
                  )}
                </NavLink>
              )
            })}
          </div>
        </nav>

        <div className="relative z-10 shrink-0 space-y-2 px-2.5 pb-3">
          {showLabels ? (
            <div className="powered-by-glass flex flex-col items-center justify-center overflow-hidden rounded-xl px-2.5 py-2 [@media(max-height:820px)]:hidden">
              <span className="relative z-[1] mb-1 text-[8px] font-bold tracking-[0.16em] text-white/70 uppercase">
                Powered by
              </span>
              <img
                src="/bcssl_white_logo.png"
                alt="Blue Cloud Softech Solutions Limited"
                className="relative z-[1] h-7 w-auto max-w-[74%] object-contain"
              />
            </div>
          ) : (
            <div className="flex justify-center px-1 [@media(max-height:820px)]:hidden">
              <img
                src="/bcss-logo-clean.png"
                alt="Blue Cloud"
                className="h-7 w-auto max-w-[44px] object-contain"
              />
            </div>
          )}

          <UserAccountCard collapsed={collapsed} />
        </div>
      </aside>
    </>
  )
}
