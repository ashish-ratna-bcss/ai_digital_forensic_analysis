import Busboy from "busboy"
import {
  createJob,
  ensureDataFiles,
  getJobById,
  listJobs,
  resumeRunningPipelines,
} from "./src/store/jobsFileStore.js"

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader("Content-Type", "application/json")
  res.end(JSON.stringify(payload))
}

function readMultipart(req) {
  return new Promise((resolve, reject) => {
    const fields = {}
    let fileMeta = null
    const chunks = []

    const busboy = Busboy({ headers: req.headers })
    busboy.on("file", (name, file, info) => {
      if (name !== "zip") {
        file.resume()
        return
      }
      fileMeta = info
      file.on("data", (data) => chunks.push(data))
    })
    busboy.on("field", (name, value) => {
      fields[name] = value
    })
    busboy.on("error", reject)
    busboy.on("finish", () => {
      resolve({
        fields,
        file: fileMeta
          ? {
              originalName: fileMeta.filename || "upload.zip",
              mimeType: fileMeta.mimeType,
              buffer: Buffer.concat(chunks),
            }
          : null,
      })
    })
    req.pipe(busboy)
  })
}

export function jobsApiPlugin() {
  return {
    name: "eagle-jobs-api",
    configureServer(server) {
      ensureDataFiles()
      resumeRunningPipelines()

      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split("?")[0] || ""
        if (!url.startsWith("/api/")) return next()

        try {
          if (url === "/api/health" && req.method === "GET") {
            return sendJson(res, 200, {
              ok: true,
              storage: "frontend/src/data/jobs.json",
            })
          }

          if (url === "/api/jobs" && req.method === "GET") {
            return sendJson(res, 200, { jobs: listJobs() })
          }

          const jobMatch = url.match(/^\/api\/jobs\/([^/]+)$/)
          if (jobMatch && req.method === "GET") {
            const job = getJobById(decodeURIComponent(jobMatch[1]))
            if (!job) return sendJson(res, 404, { error: "Job not found" })
            return sendJson(res, 200, { job })
          }

          if (url === "/api/jobs" && req.method === "POST") {
            const { fields, file } = await readMultipart(req)
            const name = String(fields.name || "").trim()
            const phone = String(fields.phone || "").trim()
            const firNum = String(fields.firNum || "").trim()

            if (!name) return sendJson(res, 400, { error: "Name is mandatory." })
            if (!phone) {
              return sendJson(res, 400, { error: "Phone name or number is mandatory." })
            }
            if (!file?.buffer?.length) {
              return sendJson(res, 400, { error: "ZIP file is required." })
            }

            const lower = (file.originalName || "").toLowerCase()
            const zipOk =
              lower.endsWith(".zip") ||
              file.mimeType === "application/zip" ||
              file.mimeType === "application/x-zip-compressed"
            if (!zipOk) {
              return sendJson(res, 400, { error: "Only ZIP files are accepted." })
            }

            const job = createJob({
              name,
              phone,
              firNum,
              originalName: file.originalName,
              size: file.buffer.length,
              buffer: file.buffer,
            })
            return sendJson(res, 201, { job })
          }

          return next()
        } catch (error) {
          return sendJson(res, 500, {
            error: error?.message || "Internal jobs API error",
          })
        }
      })
    },
  }
}
