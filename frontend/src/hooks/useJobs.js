import { useCallback, useEffect, useState } from "react"
import { fetchJob, fetchJobs } from "@/lib/jobsStore"

export function useJobs(pollMs = 1500) {
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const next = await fetchJobs()
      setJobs(next)
      setError(null)
      return next
    } catch (err) {
      setError(err?.message || "Failed to load jobs")
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    let timer

    async function tick() {
      if (cancelled) return
      await refresh()
      if (cancelled) return
      timer = window.setTimeout(tick, pollMs)
    }

    tick()

    return () => {
      cancelled = true
      if (timer) window.clearTimeout(timer)
    }
  }, [pollMs, refresh])

  return { jobs, error, loading, refresh }
}

export function useJob(jobId, pollMs = 1500) {
  const { jobs, error, loading, refresh } = useJobs(pollMs)
  const [job, setJob] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function resolve() {
      if (!jobId) {
        if (!cancelled) {
          setJob(null)
          setReady(true)
        }
        return
      }

      setReady(false)

      const fromList = jobs.find((item) => item.id === jobId)
      if (fromList) {
        if (!cancelled) {
          setJob(fromList)
          setReady(true)
        }
        return
      }

      // Wait for the first jobs list fetch before deciding the job is missing.
      if (loading) return

      try {
        const next = await fetchJob(jobId)
        if (!cancelled) {
          setJob(next)
          setReady(true)
        }
      } catch {
        if (!cancelled) {
          setJob(null)
          setReady(true)
        }
      }
    }

    resolve()

    return () => {
      cancelled = true
    }
  }, [jobId, jobs, loading])

  return { job, error, loading: loading || !ready, refresh }
}
