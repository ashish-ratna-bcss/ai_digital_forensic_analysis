import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { FileArchive, Trash2, UploadCloud } from "lucide-react"
import { createJobFromUpload, formatBytes } from "@/lib/jobsStore"
import { cn } from "@/lib/utils"

function isZipFile(file) {
  if (!file) return false
  const name = file.name.toLowerCase()
  return (
    name.endsWith(".zip") ||
    file.type === "application/zip" ||
    file.type === "application/x-zip-compressed"
  )
}

export default function UploadPage() {
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [firNum, setFirNum] = useState("")
  const [file, setFile] = useState(null)
  const [message, setMessage] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const previewLabel = useMemo(() => {
    const id = firNum.trim() || "SER-auto"
    const n = name.trim() || "Name"
    const p = phone.trim() || "Phone"
    return `${id} - ${n} - ${p}`
  }, [firNum, name, phone])

  function setZip(nextFile) {
    if (!nextFile) return
    if (!isZipFile(nextFile)) {
      setMessage({ type: "error", text: "Only ZIP folders/archives are accepted." })
      return
    }
    setFile(nextFile)
    setMessage({ type: "success", text: `${nextFile.name} ready for intake.` })
  }

  function onFileChange(event) {
    const next = event.target.files?.[0]
    setZip(next)
    event.target.value = ""
  }

  function clearFile() {
    setFile(null)
  }

  function onSubmit(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()

    if (!trimmedName) {
      setMessage({ type: "error", text: "Name is mandatory." })
      return
    }
    if (!trimmedPhone) {
      setMessage({ type: "error", text: "Phone name or number is mandatory." })
      return
    }
    if (!file) {
      setMessage({ type: "error", text: "Upload a ZIP folder before submitting." })
      return
    }
    if (!isZipFile(file)) {
      setMessage({ type: "error", text: "Only ZIP folders/archives are accepted." })
      return
    }

    setSubmitting(true)
    createJobFromUpload({
      name: trimmedName,
      phone: trimmedPhone,
      firNum,
      file,
    })
      .then((job) => {
        setMessage({
          type: "success",
          text: `Submitted ${job.label}. Saved to server JSON. Opening job…`,
        })
        setName("")
        setPhone("")
        setFirNum("")
        setFile(null)
        window.setTimeout(() => {
          navigate(`/app/jobs/${job.id}`)
        }, 450)
      })
      .catch((error) => {
        setMessage({
          type: "error",
          text: error?.message || "Could not submit intake.",
        })
        setSubmitting(false)
      })
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#f7f8fa] pt-12 lg:pt-0">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 sm:px-6">
        <h2 className="font-display text-xl font-semibold text-slate-900">Upload</h2>
        <button
          type="submit"
          form="upload-intake-form"
          disabled={submitting}
          className="inline-flex h-9 items-center rounded-lg bg-[var(--eagle-navy-900)] px-4 text-sm font-semibold text-white hover:bg-[var(--eagle-navy-800)] disabled:opacity-60"
        >
          {submitting ? "Submitting…" : "Submit"}
        </button>
      </div>

      <form
        id="upload-intake-form"
        onSubmit={onSubmit}
        className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[360px_minmax(0,1fr)]"
      >
        <aside className="min-h-0 space-y-4 overflow-y-auto border-b border-slate-200 bg-white p-5 lg:border-r lg:border-b-0">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Name <span className="text-red-500">*</span>
            </span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Subject / owner name"
              required
              className="h-10 w-full rounded-lg border border-slate-200 bg-[#f7f8fa] px-3 text-sm outline-none focus:border-[var(--eagle-gold-500)] focus:bg-white focus:ring-2 focus:ring-[var(--eagle-gold-400)]/25"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Phone name or number <span className="text-red-500">*</span>
            </span>
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Device name or mobile number"
              required
              className="h-10 w-full rounded-lg border border-slate-200 bg-[#f7f8fa] px-3 text-sm outline-none focus:border-[var(--eagle-gold-500)] focus:bg-white focus:ring-2 focus:ring-[var(--eagle-gold-400)]/25"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-500 uppercase">
              FIR number
            </span>
            <input
              value={firNum}
              onChange={(event) => setFirNum(event.target.value)}
              placeholder="Optional — auto serial if empty"
              className="h-10 w-full rounded-lg border border-slate-200 bg-[#f7f8fa] px-3 text-sm outline-none focus:border-[var(--eagle-gold-500)] focus:bg-white focus:ring-2 focus:ring-[var(--eagle-gold-400)]/25"
            />
          </label>

          <div className="rounded-lg border border-slate-200 bg-[#f7f8fa] px-3 py-2.5">
            <p className="text-sm font-medium break-all text-slate-800">{previewLabel}</p>
          </div>

          {message ? (
            <div
              className={cn(
                "rounded-lg border px-3 py-2.5 text-sm",
                message.type === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              )}
            >
              {message.text}
            </div>
          ) : null}
        </aside>

        <section className="flex min-h-0 flex-col overflow-hidden bg-white">
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragOver(false)
              setZip(event.dataTransfer.files?.[0])
            }}
            className={cn(
              "m-5 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed px-4 text-center transition",
              dragOver
                ? "border-[var(--eagle-gold-500)] bg-[rgba(184,144,46,0.08)]"
                : "border-slate-300 bg-[#f7f8fa] hover:border-[var(--eagle-gold-500)] hover:bg-white"
            )}
          >
            <label className="flex w-full cursor-pointer flex-col items-center">
              <UploadCloud className="size-10 text-[var(--eagle-gold-600)]" />
              <p className="mt-3 text-sm font-semibold text-slate-800">Drop ZIP or browse</p>
              <input
                type="file"
                accept=".zip,application/zip,application/x-zip-compressed"
                className="hidden"
                onChange={onFileChange}
              />
            </label>
          </div>

          <div className="border-y border-slate-200 bg-[#f7f8fa] px-5 py-2.5">
            <h3 className="text-sm font-semibold text-slate-900">Selected ZIP</h3>
          </div>

          <div className="min-h-0 flex-1 overflow-auto p-5">
            {!file ? (
              <div className="rounded-xl border border-dashed border-slate-200 px-4 py-12 text-center text-sm text-slate-500">
                No ZIP selected yet.
              </div>
            ) : (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-[#f7f8fa] p-4">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid size-10 place-items-center rounded-lg bg-white text-[var(--eagle-gold-600)] shadow-sm">
                    <FileArchive className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{file.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{formatBytes(file.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearFile}
                  className="inline-flex size-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
                  aria-label="Remove ZIP"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            )}
          </div>

        </section>
      </form>
    </div>
  )
}
