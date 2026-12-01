import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Eye, EyeOff, Lock, ShieldCheck, User } from "lucide-react"
import {
  EagleButton,
  EagleCheckbox,
  EagleGlassCard,
  EagleInput,
} from "@/components/eagle"
import { login } from "@/lib/auth"
import { cn } from "@/lib/utils"

const DEFAULT_USERNAME = "admin"
const DEFAULT_PASSWORD = "admin@123"

export function LoginForm({ className }) {
  const navigate = useNavigate()
  const [username, setUsername] = useState(DEFAULT_USERNAME)
  const [password, setPassword] = useState(DEFAULT_PASSWORD)
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  function onSubmit(event) {
    event.preventDefault()
    setMessage(null)

    if (!username.trim() || !password) {
      setMessage({
        type: "error",
        text: "Enter your official username and password.",
      })
      return
    }

    setLoading(true)
    window.setTimeout(() => {
      const isDefaultDemo =
        username.trim() === DEFAULT_USERNAME && password === DEFAULT_PASSWORD

      if (!isDefaultDemo) {
        setLoading(false)
        setMessage({
          type: "error",
          text: "Invalid credentials. Use admin / admin@123 for now.",
        })
        return
      }

      login(username.trim(), { remember })
      setLoading(false)
      navigate("/app/dashboard", { replace: true })
    }, 650)
  }

  return (
    <EagleGlassCard
      as="form"
      onSubmit={onSubmit}
      noValidate
      className={cn("w-full max-w-none lg:max-w-[440px]", className)}
    >
      <div className="mb-4 sm:mb-6">
        <p className="text-[11px] font-bold tracking-[0.22em] text-[var(--eagle-gold-400)] uppercase">
          Digital Forensic Access
        </p>
        <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-white sm:mt-2 sm:text-3xl">
          Sign in
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-white/72 sm:mt-2">
          Authorized Digital Forensic Department personnel only. All access is monitored and logged.
        </p>
      </div>

      {message ? (
        <div
          role="alert"
          className={cn(
            "mb-4 rounded-xl border px-3.5 py-2.5 text-sm",
            message.type === "error"
              ? "border-red-300/40 bg-red-500/15 text-red-100"
              : "border-emerald-300/35 bg-emerald-500/15 text-emerald-50"
          )}
        >
          {message.text}
        </div>
      ) : null}

      <div className="space-y-4">
        <EagleInput
          id="username"
          label="Username"
          name="username"
          icon={User}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="admin"
        />

        <EagleInput
          id="password"
          label="Password"
          name="password"
          icon={Lock}
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter password"
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="rounded-full p-1.5 text-[var(--eagle-field-muted)] transition hover:bg-black/5 hover:text-[var(--eagle-field-text)]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1">
          <EagleCheckbox
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            label="Remember this device"
          />
          <EagleButton variant="link" type="button">
            Forgot password?
          </EagleButton>
        </div>

        <EagleButton type="submit" disabled={loading} className="mt-1">
          {loading ? "Verifying..." : "Sign in securely"}
        </EagleButton>
      </div>

      <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-white/58">
        <ShieldCheck
          className="mt-0.5 size-3.5 shrink-0 text-[var(--eagle-gold-400)]"
          aria-hidden="true"
        />
        Protected channel for Eagle Force Digital Forensic Department. Unauthorized access is
        prohibited.
      </p>
    </EagleGlassCard>
  )
}
