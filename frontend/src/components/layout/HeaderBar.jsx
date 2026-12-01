import { useState } from "react"
import { Bell, Menu, PanelLeft, Search, ShieldCheck, X } from "lucide-react"
import { useLocation } from "react-router-dom"

const TITLES = {
  "/app/dashboard": {
    title: "Dashboard",
    subtitle: "Digital forensic case overview",
  },
  "/app/upload": {
    title: "Upload Evidence",
    subtitle: "Secure intake for devices and media",
  },
  "/app/results": {
    title: "Analysis Results",
    subtitle: "AI forensic findings and reports",
  },
}

export function HeaderBar({ onMenuClick, onToggleCollapse }) {
  const { pathname } = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)
  const meta = TITLES[pathname] || {
    title: "Digital Forensic Portal",
    subtitle: "Eagle Force workspace",
  }

  return (
    <header className="z-30 shrink-0 border-b border-slate-200/90 bg-white/95 backdrop-blur-xl">
      <div className="flex h-14 items-center gap-2 px-3 sm:h-16 sm:gap-3 sm:px-5 lg:px-6">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 lg:inline-flex"
          aria-label="Toggle sidebar"
        >
          <PanelLeft className="size-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-base font-semibold text-slate-900 sm:text-xl">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">{meta.subtitle}</p>
        </div>

        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search cases, exhibits..."
            className="h-10 w-56 rounded-full border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[var(--eagle-gold-500)] focus:bg-white focus:ring-2 focus:ring-[var(--eagle-gold-400)]/30 lg:w-72 xl:w-80"
          />
        </div>

        <button
          type="button"
          onClick={() => setSearchOpen((value) => !value)}
          className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm md:hidden"
          aria-label="Toggle search"
        >
          {searchOpen ? <X className="size-4" /> : <Search className="size-4" />}
        </button>

        <button
          type="button"
          className="relative inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
          <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-[var(--eagle-crimson)]" />
        </button>

        <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-700 sm:inline-flex">
          <ShieldCheck className="size-3.5" />
          <span className="text-[11px] font-semibold tracking-wide uppercase">
            Secure session
          </span>
        </div>
      </div>

      {searchOpen ? (
        <div className="border-t border-slate-100 px-3 py-2 md:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              type="search"
              placeholder="Search cases, exhibits..."
              className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[var(--eagle-gold-500)] focus:bg-white focus:ring-2 focus:ring-[var(--eagle-gold-400)]/30"
            />
          </div>
        </div>
      ) : null}
    </header>
  )
}
