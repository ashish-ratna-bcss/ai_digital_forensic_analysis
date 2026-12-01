import { useEffect, useState } from "react"
import { Navigate, Outlet } from "react-router-dom"
import { Menu } from "lucide-react"
import { Sidebar } from "@/components/layout/Sidebar"
import { isAuthenticated } from "@/lib/auth"

const SIDEBAR_COLLAPSED_KEY = "eagle.sidebar.collapsed"

function readCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1"
  } catch {
    return false
  }
}

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(readCollapsed)

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? "1" : "0")
    } catch {
      /* ignore */
    }
  }, [collapsed])

  useEffect(() => {
    function onResize() {
      if (window.innerWidth >= 1024) setMobileOpen(false)
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

  if (!isAuthenticated()) {
    return <Navigate to="/" replace />
  }

  function toggleCollapse() {
    setCollapsed((prev) => !prev)
  }

  return (
    <div className="flex h-dvh max-h-dvh w-full overflow-hidden bg-white text-slate-900">
      <Sidebar
        mobileOpen={mobileOpen}
        collapsed={collapsed}
        onCloseMobile={() => setMobileOpen(false)}
        onToggleCollapse={toggleCollapse}
      />

      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="absolute top-3 left-3 z-20 inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>

        <main className="min-h-0 min-w-0 flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
