import { Link } from "react-router-dom"
import { ArrowUpRight, BriefcaseBusiness, Upload } from "lucide-react"
import { useJobs } from "@/hooks/useJobs"
import { formatDateTime } from "@/lib/jobsStore"
import { cn } from "@/lib/utils"

function statusClass(status) {
  if (status === "Ready") return "bg-emerald-100 text-emerald-700"
  if (status === "In review") return "bg-sky-100 text-sky-700"
  if (status === "AI analysis" || status === "Parsing" || status === "Extracting") {
    return "bg-amber-100 text-amber-800"
  }
  return "bg-slate-200 text-slate-700"
}

export default function JobsPage() {
  const { jobs, error } = useJobs()

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#f7f8fa] pt-12 lg:pt-0">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 sm:px-6">
        <h2 className="font-display text-xl font-semibold text-slate-900">Job status</h2>
        <Link
          to="/app/upload"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--eagle-navy-900)] px-3.5 text-sm font-semibold text-white hover:bg-[var(--eagle-navy-800)]"
        >
          <Upload className="size-3.5" />
          New upload
        </Link>
      </div>

      <div className="min-h-0 flex-1 overflow-auto bg-white">
        {error ? (
          <div className="m-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Could not load jobs: {error}. Restart `npm run dev` in `/frontend`.
          </div>
        ) : null}
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="sticky top-0 z-10 border-b border-slate-200 bg-[#f7f8fa] text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-3">Case</th>
              <th className="px-5 py-3">Subject</th>
              <th className="px-5 py-3">ZIP</th>
              <th className="px-5 py-3">Submitted</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-16 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <BriefcaseBusiness className="size-10 text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-800">No jobs yet</p>
                    <Link
                      to="/app/upload"
                      className="mt-4 inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      Upload ZIP
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              jobs.map((job) => (
                <tr key={job.id} className="border-b border-slate-100 hover:bg-slate-50/90">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{job.caseId}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-800">{job.name}</p>
                    <p className="text-xs text-slate-500">{job.phone}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{job.zipName}</td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-slate-600">
                    {formatDateTime(job.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={cn(
                        "inline-flex rounded-md px-2.5 py-1 text-[11px] font-semibold",
                        statusClass(job.status)
                      )}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/app/jobs/${encodeURIComponent(job.id)}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      Open
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  )
}
