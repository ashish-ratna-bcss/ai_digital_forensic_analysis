/**
 * File-backed jobs store for Vite dev middleware.
 * Persists to frontend/src/data/jobs.json (no separate backend).
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const DATA_DIR = path.resolve(__dirname, "../data")
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads")
export const JOBS_FILE = path.join(DATA_DIR, "jobs.json")

const PIPELINE_STEPS = [
  { id: "intake", label: "Intake", description: "ZIP registered and queued for processing" },
  { id: "extract", label: "Extraction", description: "Archive unpacked and file tree built" },
  { id: "parse", label: "Parse & index", description: "Artifacts parsed and indexed" },
  { id: "ai", label: "AI analysis", description: "Automated forensic analysis" },
  { id: "review", label: "Examiner review", description: "Human verification of findings" },
  { id: "complete", label: "Complete", description: "Case package ready for explorer" },
]

const timers = new Map()

function formatCaseLabel(caseId, name, phone) {
  return `${caseId} - ${name} - ${phone}`
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 B"
  const units = ["B", "KB", "MB", "GB", "TB"]
  let value = bytes
  let i = 0
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024
    i += 1
  }
  return `${value.toFixed(value >= 10 || i === 0 ? 0 : 1)} ${units[i]}`
}

function formatDateTime(iso) {
  if (!iso) return "—"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function ensureDataFiles() {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
  if (!fs.existsSync(JOBS_FILE)) {
    fs.writeFileSync(JOBS_FILE, JSON.stringify({ serial: 0, jobs: [] }, null, 2))
  }
}

export function readStore() {
  ensureDataFiles()
  try {
    const parsed = JSON.parse(fs.readFileSync(JOBS_FILE, "utf8"))
    return {
      serial: Number(parsed.serial || 0),
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
    }
  } catch {
    return { serial: 0, jobs: [] }
  }
}

export function writeStore(store) {
  ensureDataFiles()
  const tmp = `${JOBS_FILE}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2))
  fs.renameSync(tmp, JOBS_FILE)
}

function nextSerialId(store) {
  const year = new Date().getFullYear()
  store.serial += 1
  return `SER-${year}-${String(store.serial).padStart(4, "0")}`
}

function buildStepData(stepId, job) {
  const base = {
    caseId: job.caseId,
    subject: job.name,
    phone: job.phone,
    zipName: job.zipName,
    zipSize: formatBytes(job.zipSize),
  }

  switch (stepId) {
    case "intake":
      return {
        ...base,
        receivedAt: job.createdAt,
        checksum: job.checksum,
        storedAs: job.storedFileName,
        notes: "ZIP accepted into Digital Forensic intake queue.",
        files: [{ name: job.zipName, size: formatBytes(job.zipSize), type: "zip" }],
      }
    case "extract":
      return {
        ...base,
        unpackedAt: new Date().toISOString(),
        entries: job.artifacts?.length || 0,
        files: (job.artifacts || []).map((a) => ({
          name: a.name,
          size: a.size,
          type: a.ext,
        })),
      }
    case "parse":
      return {
        ...base,
        indexedItems: (job.artifacts || []).length,
        files: (job.artifacts || []).map((a) => ({
          name: a.name,
          size: a.size,
          type: a.ext,
          status: "Ready",
          modified: a.modified,
        })),
      }
    case "ai":
      return {
        ...base,
        model: "Eagle-DF-AI v1",
        findings: [
          "Primary device identity matched to subject phone.",
          "Timeline clusters generated for last 30 days.",
          "Priority artifacts flagged for examiner review.",
        ],
        confidence: "0.86",
      }
    case "review":
      return {
        ...base,
        reviewer: "Forensic Admin",
        checklist: [
          { item: "Chain of custody verified", done: true },
          { item: "Hash match confirmed", done: true },
          { item: "AI findings validated", done: true },
        ],
      }
    case "complete":
      return {
        ...base,
        packageReady: true,
        explorerPath: formatCaseLabel(job.caseId, job.name, job.phone),
        report: "AI_Summary.pdf",
        completedAt: new Date().toISOString(),
      }
    default:
      return base
  }
}

function makeArtifacts(job) {
  const stamp = formatDateTime(job.createdAt)
  return [
    {
      id: `${job.id}-chat`,
      name: "chat_export.json",
      type: "file",
      ext: "json",
      size: "2.4 MB",
      bytes: 2.4 * 1024 * 1024,
      modified: stamp,
      modifiedAt: job.createdAt,
      status: "Ready",
    },
    {
      id: `${job.id}-contacts`,
      name: "contacts.csv",
      type: "file",
      ext: "csv",
      size: "420 KB",
      bytes: 420 * 1024,
      modified: stamp,
      modifiedAt: job.createdAt,
      status: "Ready",
    },
    {
      id: `${job.id}-media`,
      name: "media_index.xml",
      type: "file",
      ext: "xml",
      size: "860 KB",
      bytes: 860 * 1024,
      modified: stamp,
      modifiedAt: job.createdAt,
      status: "Analyzing",
    },
    {
      id: `${job.id}-report`,
      name: "AI_Summary.pdf",
      type: "file",
      ext: "pdf",
      size: "1.1 MB",
      bytes: 1.1 * 1024 * 1024,
      modified: stamp,
      modifiedAt: job.createdAt,
      status: "Queued",
    },
    {
      id: `${job.id}-hash`,
      name: "hash_manifest.txt",
      type: "file",
      ext: "txt",
      size: "12 KB",
      bytes: 12 * 1024,
      modified: stamp,
      modifiedAt: job.createdAt,
      status: "Ready",
    },
  ]
}

function createPipeline(job) {
  return PIPELINE_STEPS.map((step, index) => ({
    id: step.id,
    label: step.label,
    description: step.description,
    status: index === 0 ? "completed" : index === 1 ? "running" : "pending",
    startedAt: index <= 1 ? job.createdAt : null,
    completedAt: index === 0 ? job.createdAt : null,
    data: index === 0 ? buildStepData("intake", job) : null,
  }))
}

function updateJob(jobId, updater) {
  const store = readStore()
  const index = store.jobs.findIndex((job) => job.id === jobId)
  if (index < 0) return null
  store.jobs[index] = updater(store.jobs[index])
  writeStore(store)
  return store.jobs[index]
}

function advancePipeline(jobId) {
  updateJob(jobId, (job) => {
    const pipeline = job.pipeline.map((step) => ({ ...step }))
    const runningIndex = pipeline.findIndex((step) => step.status === "running")
    if (runningIndex < 0) {
      return {
        ...job,
        status: "Ready",
        currentStep: "complete",
        updatedAt: new Date().toISOString(),
      }
    }

    const now = new Date().toISOString()
    pipeline[runningIndex] = {
      ...pipeline[runningIndex],
      status: "completed",
      completedAt: now,
      data: buildStepData(pipeline[runningIndex].id, job),
    }

    const nextIndex = runningIndex + 1
    if (nextIndex < pipeline.length) {
      pipeline[nextIndex] = {
        ...pipeline[nextIndex],
        status: "running",
        startedAt: now,
      }

      const stepId = pipeline[nextIndex].id
      const statusMap = {
        extract: "Extracting",
        parse: "Parsing",
        ai: "AI analysis",
        review: "In review",
        complete: "Ready",
      }

      const artifacts = (job.artifacts || []).map((item) => {
        if (stepId === "parse") {
          return { ...item, status: "Ready", modifiedAt: now, modified: formatDateTime(now) }
        }
        if (stepId === "ai" || stepId === "complete") {
          return { ...item, status: "Ready", modifiedAt: now, modified: formatDateTime(now) }
        }
        return item
      })

      return {
        ...job,
        pipeline,
        artifacts,
        currentStep: stepId,
        status: statusMap[stepId] || "Processing",
        updatedAt: now,
      }
    }

    return {
      ...job,
      pipeline,
      currentStep: "complete",
      status: "Ready",
      updatedAt: now,
      artifacts: (job.artifacts || []).map((item) => ({
        ...item,
        status: "Ready",
        modifiedAt: now,
        modified: formatDateTime(now),
      })),
    }
  })

  const latest = readStore().jobs.find((job) => job.id === jobId)
  if (!latest) return
  if (latest.pipeline.some((step) => step.status === "running")) {
    const timer = setTimeout(() => advancePipeline(jobId), 1600)
    timers.set(jobId, timer)
  } else {
    timers.delete(jobId)
  }
}

function schedulePipeline(jobId) {
  const job = getJobById(jobId)
  if (job?.freezePipeline) return
  if (timers.has(jobId)) clearTimeout(timers.get(jobId))
  timers.set(jobId, setTimeout(() => advancePipeline(jobId), 1400))
}

export function resumeRunningPipelines() {
  readStore().jobs.forEach((job) => {
    if (job.freezePipeline) return
    if (job.pipeline?.some((step) => step.status === "running")) {
      schedulePipeline(job.id)
    }
  })
}

export function listJobs() {
  return readStore().jobs
}

export function getJobById(id) {
  return readStore().jobs.find((job) => job.id === id) || null
}

export function createJob({ name, phone, firNum, originalName, size, buffer }) {
  const store = readStore()
  const caseId = firNum || nextSerialId(store)
  const now = new Date().toISOString()
  const id = `job-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const safe = String(originalName || "upload.zip").replace(/[^a-zA-Z0-9._-]/g, "_")
  const storedFileName = `${Date.now()}-${safe}`
  fs.writeFileSync(path.join(UPLOAD_DIR, storedFileName), buffer)

  const draft = {
    id,
    caseId,
    firProvided: Boolean(firNum),
    name,
    phone,
    label: formatCaseLabel(caseId, name, phone),
    zipName: originalName,
    zipSize: size || buffer.length || 0,
    storedFileName,
    storedPath: `src/data/uploads/${storedFileName}`,
    checksum: `sha256:${id.replace(/-/g, "").slice(0, 16)}`,
    status: "Extracting",
    currentStep: "extract",
    createdAt: now,
    updatedAt: now,
    artifacts: [],
    pipeline: [],
  }

  draft.artifacts = makeArtifacts(draft)
  draft.pipeline = createPipeline(draft)
  store.jobs = [draft, ...store.jobs]
  writeStore(store)
  schedulePipeline(draft.id)
  return draft
}
