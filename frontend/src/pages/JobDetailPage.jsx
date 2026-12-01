import { useMemo, useState } from "react"
import { Link, Navigate, useParams } from "react-router-dom"
import { ArrowLeft, CheckCircle2, FolderOpen } from "lucide-react"
import { useJob } from "@/hooks/useJobs"
import { formatBytes, formatDateTime } from "@/lib/jobsStore"
import { cn } from "@/lib/utils"

function statusClass(status) {
  if (status === "Ready") return "bg-emerald-100 text-emerald-700"
  if (status === "In review") return "bg-sky-100 text-sky-700"
  if (status === "AI analysis" || status === "Parsing" || status === "Extracting") {
    return "bg-amber-100 text-amber-800"
  }
  return "bg-slate-200 text-slate-700"
}

export default function JobDetailPage() {
  const { jobId } = useParams()
  const { job, loading } = useJob(jobId)
  const [tab, setTab] = useState(null)

  const activeTab = useMemo(() => {
    if (!job) return null
    if (tab && job.pipeline.some((step) => step.id === tab)) return tab
    const running = job.pipeline.find((step) => step.status === "running")
    const lastDone = [...job.pipeline].reverse().find((step) => step.status === "completed")
    return running?.id || lastDone?.id || job.pipeline[0]?.id
  }, [job, tab])

  if (loading) {
    return (
      <div className="grid h-full place-items-center bg-white pt-12 text-sm text-slate-500 lg:pt-0">
        Loading job…
      </div>
    )
  }

  if (!job) {
    return <Navigate to="/app/jobs" replace />
  }

  const activeStep = job.pipeline.find((step) => step.id === activeTab) || job.pipeline[0]

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white pt-12 lg:pt-0">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 sm:px-6">
        <div className="min-w-0">
          <Link
            to="/app/jobs"
            className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="size-3.5" />
            Jobs
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-semibold break-all text-slate-900">
              {job.label}
            </h2>
            <span
              className={cn(
                "inline-flex rounded px-2 py-0.5 text-[11px] font-semibold",
                statusClass(job.status)
              )}
            >
              {job.status}
            </span>
          </div>
        </div>
        <Link
          to="/app/results"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          <FolderOpen className="size-3.5" />
          Explorer
        </Link>
      </div>

      <div className="shrink-0 overflow-x-auto border-b border-slate-200 bg-slate-50 px-5">
        <div className="flex min-w-max gap-0">
          {job.pipeline.map((step) => {
            const active = step.id === activeStep.id
            const locked = step.status === "pending"
            return (
              <button
                key={step.id}
                type="button"
                disabled={locked}
                onClick={() => setTab(step.id)}
                className={cn(
                  "border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition",
                  active
                    ? "border-slate-900 text-slate-900"
                    : locked
                      ? "cursor-not-allowed border-transparent text-slate-300"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                )}
              >
                {step.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <StagePanel step={activeStep} job={job} />
      </div>
    </div>
  )
}

function StagePanel({ step, job }) {
  const data = step.data || {}

  if (step.status === "pending") {
    return <p className="px-5 py-12 text-sm text-slate-500">This stage has not started.</p>
  }

  if (step.status === "running" && !data) {
    return <p className="px-5 py-12 text-sm text-slate-500">Stage running…</p>
  }

  if (step.id === "intake") {
    const rows = [
      ["Case ID", job.caseId],
      ["Subject", job.name],
      ["Phone", job.phone],
      ["Archive", job.zipName],
      ["Size", formatBytes(job.zipSize)],
      ["Checksum", job.checksum],
      ["Stored as", job.storedFileName || data.storedAs || "—"],
      ["Received", formatDateTime(job.createdAt)],
    ]
    return (
      <table className="w-full text-left text-sm">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b border-slate-100">
              <th className="w-40 px-5 py-3 font-medium text-slate-500">{label}</th>
              <td className="px-5 py-3 break-all text-slate-900">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  if (step.id === "extract" || step.id === "parse") {
    const rows = (data.files?.length ? data.files : job.artifacts || []).map((file, i) => ({
      id: file.id || `${file.name}-${i}`,
      name: file.name,
      type: (file.type || file.ext || "file").toString().toUpperCase(),
      size: file.size || "—",
      status: step.id === "parse" ? "Indexed" : null,
    }))

    return (
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-2.5">Name</th>
            <th className="px-5 py-2.5">Type</th>
            <th className="px-5 py-2.5">Size</th>
            {step.id === "parse" ? <th className="px-5 py-2.5">Status</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
              <td className="px-5 py-3 font-medium text-slate-800">{row.name}</td>
              <td className="px-5 py-3 text-slate-600">{row.type}</td>
              <td className="px-5 py-3 text-slate-600">{row.size}</td>
              {step.id === "parse" ? (
                <td className="px-5 py-3">
                  <span className="inline-flex rounded px-2 py-0.5 text-[11px] font-semibold bg-emerald-100 text-emerald-700">
                    {row.status}
                  </span>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  if (step.id === "ai") {
    return (
      <div className="px-5 py-4">
        <table className="mb-4 w-full text-left text-sm">
          <tbody>
            <tr className="border-b border-slate-100">
              <th className="w-40 px-0 py-3 font-medium text-slate-500">Model</th>
              <td className="py-3 text-slate-900">{data.model || "Eagle-DF-AI v1"}</td>
            </tr>
            <tr className="border-b border-slate-100">
              <th className="w-40 px-0 py-3 font-medium text-slate-500">Confidence</th>
              <td className="py-3 text-slate-900">{data.confidence || "—"}</td>
            </tr>
          </tbody>
        </table>
        <h3 className="mb-2 text-sm font-semibold text-slate-900">Findings</h3>
        <ul className="text-sm text-slate-700">
          {(data.findings || []).map((item) => (
            <li key={item} className="border-b border-slate-100 py-3">
              {item}
            </li>
          ))}
        </ul>
      </div>
    )
  }

  if (step.id === "review") {
    return (
      <ul className="px-5 py-2">
        {(data.checklist || []).map((item) => (
          <li
            key={item.item}
            className="flex items-center gap-2 border-b border-slate-100 py-3 text-sm text-slate-800"
          >
            <CheckCircle2 className="size-4 text-emerald-600" />
            {item.item}
          </li>
        ))}
      </ul>
    )
  }

  if (step.id === "complete") {
    return (
      <div className="px-5 py-4">
        <table className="mb-5 w-full text-left text-sm">
          <tbody>
            <tr className="border-b border-slate-100">
              <th className="w-40 py-3 font-medium text-slate-500">Package</th>
              <td className="py-3 break-all text-slate-900">{job.label}</td>
            </tr>
            <tr className="border-b border-slate-100">
              <th className="w-40 py-3 font-medium text-slate-500">Report</th>
              <td className="py-3 text-slate-900">{data.report || "AI_Summary.pdf"}</td>
            </tr>
            <tr className="border-b border-slate-100">
              <th className="w-40 py-3 font-medium text-slate-500">Completed</th>
              <td className="py-3 text-slate-900">
                {formatDateTime(data.completedAt || job.updatedAt)}
              </td>
            </tr>
          </tbody>
        </table>
        <Link
          to="/app/results"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--eagle-navy-900)] px-3.5 text-sm font-semibold text-white hover:bg-[var(--eagle-navy-800)]"
        >
          <FolderOpen className="size-3.5" />
          Open in explorer
        </Link>
      </div>
    )
  }

  return <p className="px-5 py-12 text-sm text-slate-500">No data.</p>
}
