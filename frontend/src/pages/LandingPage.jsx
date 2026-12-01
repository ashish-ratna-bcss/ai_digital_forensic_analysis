import { Navigate } from "react-router-dom"
import { EagleBrand, EagleCrest, EaglePurpose } from "@/components/eagle"
import { LoginForm } from "@/components/LoginForm"
import { isAuthenticated } from "@/lib/auth"

export default function LandingPage() {
  if (isAuthenticated()) {
    return <Navigate to="/app/dashboard" replace />
  }

  return (
    <div className="relative min-h-dvh w-full bg-[var(--eagle-navy-900)] text-white lg:h-dvh lg:max-h-dvh lg:overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src="/eagle-force-hero.jpg"
          alt=""
          className="hero-media h-full w-full object-cover object-[center_28%] sm:object-[center_35%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,14,30,0.92)_0%,rgba(4,14,30,0.78)_42%,rgba(4,14,30,0.94)_100%)] lg:bg-[linear-gradient(105deg,rgba(4,14,30,0.94)_0%,rgba(4,14,30,0.78)_36%,rgba(4,14,30,0.5)_62%,rgba(4,14,30,0.88)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(232,200,114,0.14),transparent_42%)]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col px-4 sm:px-6 md:px-8 lg:h-full lg:max-h-dvh lg:px-10 xl:px-14">
        <header className="brand-enter flex h-14 shrink-0 items-center sm:h-16">
          <EagleBrand size="sm" />
        </header>

        <main className="flex min-h-0 flex-1 flex-col gap-6 py-4 sm:gap-8 sm:py-5 lg:grid lg:grid-cols-2 lg:items-center lg:gap-10 lg:overflow-hidden xl:gap-14">
          <section className="form-enter order-1 flex w-full justify-center lg:order-2 lg:justify-end">
            <LoginForm className="w-full max-w-[440px]" />
          </section>

          <section className="brand-enter order-2 w-full min-w-0 lg:order-1">
            <EagleCrest className="mb-4 hidden xl:block" size="md" />
            <EaglePurpose />
          </section>
        </main>

        <footer className="brand-enter mt-auto flex shrink-0 flex-col gap-1 border-t border-white/10 py-3 text-[10px] text-white/45 sm:h-14 sm:flex-row sm:items-center sm:justify-between sm:py-0 sm:text-[11px] md:text-xs">
          <p>© {new Date().getFullYear()} Telangana Eagle Force · Digital Forensic Department</p>
          <p>Authorized departmental use only</p>
        </footer>
      </div>
    </div>
  )
}
