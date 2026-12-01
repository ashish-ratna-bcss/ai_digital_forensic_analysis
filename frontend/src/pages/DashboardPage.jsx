import { useMemo } from "react"
import { Link } from "react-router-dom"
import {
  BriefcaseBusiness,
  Clock3,
  FileSearch,
  FolderOpen,
  HardDrive,
  Upload,
} from "lucide-react"
import { useJobs } from "@/hooks/useJobs"
import { formatDateTime, PIPELINE_STEPS } from "@/lib/jobsStore"
import { cn } from "@/lib/utils"

function statusClass(status) {
  if (status === "Ready") return "bg-emerald-100 text-emerald-700"
  if (status === "In review") return "bg-sky-100 text-sky-700"
  if (status === "AI analysis" || status === "Parsing" || status === "Extracting") {
    return "bg-amber-100 text-amber-800"
  }
  return "bg-slate-200 text-slate-700"
}

export default function DashboardPage() {
  const { jobs } = useJobs()

  const kpis = useMemo(() => {
    const active = jobs.filter((job) => job.status !== "Ready").length
    const ready = jobs.filter((job) => job.status === "Ready").length
    const exhibits = jobs.reduce((sum, job) => sum + (job.artifacts?.length || 0), 0)
    return [
      {
        id: "cases",
        label: "Active cases",
        value: String(active).padStart(2, "0"),
        icon: FileSearch,
        bar: "bg-[var(--eagle-navy-800)]",
      },
      {
        id: "uploads",
        label: "Total jobs",
        value: String(jobs.length).padStart(2, "0"),
        icon: Upload,
        bar: "bg-[var(--eagle-gold-600)]",
      },
      {
        id: "exhibits",
        label: "Artifacts",
        value: String(exhibits),
        icon: HardDrive,
        bar: "bg-emerald-700",
      },
      {
        id: "ready",
        label: "Ready",
        value: String(ready).padStart(2, "0"),
        icon: Clock3,
        bar: "bg-sky-700",
      },
    ]
  }, [jobs])

  const queue = useMemo(() => {
    return PIPELINE_STEPS.slice(0, 4).map((step) => {
      const count = jobs.filter((job) =>
        job.pipeline?.some((item) => item.id === step.id && item.status === "running")
      ).length
      const touched = jobs.filter((job) =>
        job.pipeline?.some(
          (item) => item.id === step.id && (item.status === "running" || item.status === "completed")
        )
      ).length
      const pct = jobs.length ? Math.round((touched / jobs.length) * 100) : 0
      return { stage: step.label, count, pct: Math.max(pct, count ? 24 : 0) }
    })
  }, [jobs])

  const recent = jobs.slice(0, 8)

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white pt-12 lg:pt-0">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 sm:px-6">
        <h2 className="font-display text-xl font-semibold text-slate-900">Dashboard</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/app/upload"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--eagle-navy-900)] px-3.5 text-sm font-semibold text-white hover:bg-[var(--eagle-navy-800)]"
          >
            <Upload className="size-3.5" />
            New upload
          </Link>
          <Link
            to="/app/jobs"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <BriefcaseBusiness className="size-3.5" />
            Jobs
          </Link>
          <Link
            to="/app/results"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <FolderOpen className="size-3.5" />
            Explorer
          </Link>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex min-h-0 min-w-0 flex-col overflow-hidden border-b border-slate-200 lg:border-r lg:border-b-0">
          <section className="grid shrink-0 grid-cols-2 border-b border-slate-200 lg:grid-cols-4">
            {kpis.map((kpi) => {
              const Icon = kpi.icon
              return (
                <article key={kpi.id} className="relative bg-white px-4 py-4 sm:px-5">
                  <div
                    className={cn(
                      "absolute top-3 bottom-3 left-3 w-1 rounded-full",
                      kpi.bar
                    )}
                  />
                  <div className="flex items-start justify-between gap-3 pl-4">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-500">{kpi.label}</p>
                      <p className="mt-1.5 font-display text-[1.75rem] leading-none font-semibold text-slate-900">
                        {kpi.value}
                      </p>
                    </div>
                    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-slate-100 text-slate-600">
                      <Icon className="size-4" />
                    </span>
                  </div>
                </article>
              )
            })}
          </section>

          <section className="flex min-h-0 flex-1 flex-col">
            <div className="shrink-0 border-b border-slate-200 px-5 py-2.5">
              <h3 className="text-sm font-semibold text-slate-900">Recent examinations</h3>
            </div>
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-2.5">Case</th>
                    <th className="hidden px-5 py-2.5 md:table-cell">Phone</th>
                    <th className="px-5 py-2.5">Updated</th>
                    <th className="px-5 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-12 text-center text-sm text-slate-500">
                        No jobs yet.
                      </td>
                    </tr>
                  ) : (
                    recent.map((job) => (
                      <tr key={job.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <Link to={`/app/jobs/${job.id}`} className="font-medium text-slate-800 hover:underline">
                            {job.label}
                          </Link>
                        </td>
                        <td className="hidden px-5 py-3 text-slate-600 md:table-cell">{job.phone}</td>
                        <td className="px-5 py-3 whitespace-nowrap text-slate-600">
                          {formatDateTime(job.updatedAt || job.createdAt)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={cn(
                              "inline-flex rounded px-2 py-0.5 text-[11px] font-semibold",
                              statusClass(job.status)
                            )}
                          >
                            {job.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="flex min-h-0 flex-col overflow-hidden">
          <div className="shrink-0 border-b border-slate-200 px-5 py-2.5">
            <h3 className="text-sm font-semibold text-slate-900">Queue</h3>
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {queue.map((item) => (
              <div key={item.stage}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{item.stage}</span>
                  <span className="tabular-nums text-slate-500">{item.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded bg-slate-100">
                  <div
                    className="h-full rounded bg-[var(--eagle-gold-500)]"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}
