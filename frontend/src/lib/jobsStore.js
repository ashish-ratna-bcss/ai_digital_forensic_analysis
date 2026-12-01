/** Client helpers + API access. Jobs persist in frontend/src/data/jobs.json via Vite. */

export const PIPELINE_STEPS = [
  {
    id: "intake",
    label: "Intake",
    description: "ZIP registered and queued for processing",
  },
  {
    id: "extract",
    label: "Extraction",
    description: "Archive unpacked and file tree built",
  },
  {
    id: "parse",
    label: "Parse & index",
    description: "Artifacts parsed and indexed",
  },
  {
    id: "ai",
    label: "AI analysis",
    description: "Automated forensic analysis",
  },
  {
    id: "review",
    label: "Examiner review",
    description: "Human verification of findings",
  },
  {
    id: "complete",
    label: "Complete",
    description: "Case package ready for explorer",
  },
]

export function formatCaseLabel(caseId, name, phone) {
  return `${caseId} - ${name} - ${phone}`
}

export function formatBytes(bytes) {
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

export function formatDateTime(iso) {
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

async function parseError(response) {
  try {
    const data = await response.json()
    return data.error || response.statusText
  } catch {
    return response.statusText || "Request failed"
  }
}

export async function fetchJobs() {
  const response = await fetch("/api/jobs")
  if (!response.ok) throw new Error(await parseError(response))
  const data = await response.json()
  return Array.isArray(data.jobs) ? data.jobs : []
}

export async function fetchJob(id) {
  const response = await fetch(`/api/jobs/${encodeURIComponent(id)}`)
  if (!response.ok) throw new Error(await parseError(response))
  const data = await response.json()
  return data.job || null
}

export async function createJobFromUpload({ name, phone, firNum, file }) {
  const form = new FormData()
  form.append("name", name.trim())
  form.append("phone", phone.trim())
  form.append("firNum", (firNum || "").trim())
  form.append("zip", file)

  const response = await fetch("/api/jobs", {
    method: "POST",
    body: form,
  })

  if (!response.ok) throw new Error(await parseError(response))
  const data = await response.json()
  return data.job
}

function folderMeta(children, fallbackIso) {
  const files = []
  function walk(nodes) {
    nodes.forEach((node) => {
      if (node.type === "file") files.push(node)
      if (node.children) walk(node.children)
    })
  }
  walk(children)

  const totalBytes = files.reduce((sum, file) => sum + (file.bytes || 0), 0)
  const latest = files.reduce((max, file) => {
    const t = new Date(file.modifiedAt || 0).getTime()
    return t > max ? t : max
  }, new Date(fallbackIso || 0).getTime())

  let status = "Ready"
  if (files.some((f) => f.status === "Analyzing" || f.status === "Queued")) {
    status = files.some((f) => f.status === "Analyzing") ? "Analyzing" : "Queued"
  }

  const modifiedAt = new Date(latest || Date.now()).toISOString()
  return {
    size: files.length ? formatBytes(totalBytes) : "0 B",
    bytes: totalBytes,
    modified: formatDateTime(modifiedAt),
    modifiedAt,
    status,
    itemCount: files.length,
  }
}

export function buildExplorerTree(jobs = []) {
  const caseFolders = jobs.map((job) => {
    const extractChildren = (job.artifacts || []).filter(
      (a) => a.ext !== "pdf" && a.name !== "hash_manifest.txt"
    )
    const reportChildren = (job.artifacts || []).filter(
      (a) => a.ext === "pdf" || a.name === "hash_manifest.txt"
    )

    const zipFile = {
      id: `${job.id}-zip`,
      name: job.zipName,
      type: "file",
      ext: "zip",
      size: formatBytes(job.zipSize),
      bytes: job.zipSize,
      modified: formatDateTime(job.createdAt),
      modifiedAt: job.createdAt,
      status: job.status === "Ready" ? "Ready" : "Analyzing",
    }

    const extractFolder = {
      id: `${job.id}-extract`,
      name: "Mobile_Extract",
      type: "folder",
      children: extractChildren,
      ...folderMeta(extractChildren, job.updatedAt || job.createdAt),
    }

    const reportsFolder = {
      id: `${job.id}-reports`,
      name: "Reports",
      type: "folder",
      children: reportChildren,
      ...folderMeta(reportChildren, job.updatedAt || job.createdAt),
    }

    const caseChildren = [zipFile, extractFolder, reportsFolder]
    return {
      id: job.id,
      name: job.label,
      type: "folder",
      caseId: job.caseId,
      children: caseChildren,
      ...folderMeta(caseChildren, job.updatedAt || job.createdAt),
      status: job.status === "Ready" ? "Ready" : job.status,
    }
  })

  return [
    {
      id: "cases",
      name: "Cases",
      type: "folder",
      children: caseFolders,
      ...folderMeta(caseFolders, new Date().toISOString()),
    },
  ]
}

export function findNode(nodes, id) {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.children) {
      const found = findNode(node.children, id)
      if (found) return found
    }
  }
  return null
}

export function findPath(nodes, id, trail = []) {
  for (const node of nodes) {
    const next = [...trail, node]
    if (node.id === id) return next
    if (node.children) {
      const found = findPath(node.children, id, next)
      if (found) return found
    }
  }
  return null
}
