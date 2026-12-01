import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  ChevronDown,
  ChevronRight,
  File,
  FileArchive,
  FileCode2,
  FileJson,
  FileText,
  FileVideo,
  Folder,
  FolderOpen,
  Grid2X2,
  HardDrive,
  List,
  Search,
  Upload,
} from "lucide-react"
import { useJobs } from "@/hooks/useJobs"
import { buildExplorerTree, findNode, findPath } from "@/lib/jobsStore"
import { cn } from "@/lib/utils"

function fileIcon(ext) {
  if (["mp4", "mov", "avi"].includes(ext)) return FileVideo
  if (["zip", "rar", "7z"].includes(ext)) return FileArchive
  if (["json", "xml", "db"].includes(ext)) return FileJson
  if (["pdf", "txt", "log", "csv"].includes(ext)) return FileText
  if (["e01", "dd", "img"].includes(ext)) return HardDrive
  if (["js", "py"].includes(ext)) return FileCode2
  return File
}

function statusTone(status) {
  if (status === "Ready") return "bg-emerald-100 text-emerald-700"
  if (status === "Analyzing" || status === "Extracting" || status === "Parsing") {
    return "bg-amber-100 text-amber-800"
  }
  if (status === "Queued") return "bg-slate-200 text-slate-700"
  return "bg-sky-100 text-sky-700"
}

function TreeItem({ node, depth, activeId, expanded, onToggle, onSelect }) {
  const isFolder = node.type === "folder"
  const open = expanded.has(node.id)
  const active = activeId === node.id
  const Icon = isFolder ? (open ? FolderOpen : Folder) : fileIcon(node.ext || "")

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          onSelect(node.id)
          if (isFolder) onToggle(node.id)
        }}
        className={cn(
          "flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-[13px] transition",
          active
            ? "bg-[rgba(184,144,46,0.16)] font-semibold text-slate-900"
            : "text-slate-700 hover:bg-slate-100"
        )}
        style={{ paddingLeft: 8 + depth * 14 }}
      >
        {isFolder ? (
          open ? (
            <ChevronDown className="size-3.5 shrink-0 text-slate-400" />
          ) : (
            <ChevronRight className="size-3.5 shrink-0 text-slate-400" />
          )
        ) : (
          <span className="inline-block size-3.5 shrink-0" />
        )}
        <Icon
          className={cn(
            "size-4 shrink-0",
            isFolder ? "text-[var(--eagle-gold-600)]" : "text-slate-500"
          )}
        />
        <span className="truncate" title={node.name}>
          {node.name}
        </span>
      </button>

      {isFolder && open
        ? node.children?.map((child) => (
            <TreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              activeId={activeId}
              expanded={expanded}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))
        : null}
    </div>
  )
}

export default function ResultsPage() {
  const { jobs } = useJobs()
  const tree = useMemo(() => buildExplorerTree(jobs), [jobs])

  const firstCaseId = tree[0]?.children?.[0]?.id || "cases"
  const [activeId, setActiveId] = useState(firstCaseId)
  const [expanded, setExpanded] = useState(() => new Set(["cases", firstCaseId]))
  const [query, setQuery] = useState("")
  const [view, setView] = useState("list")
  const [selectedFileId, setSelectedFileId] = useState(null)

  useEffect(() => {
    if (!findNode(tree, activeId)) {
      setActiveId(firstCaseId)
      setExpanded(new Set(["cases", firstCaseId]))
    }
  }, [tree, activeId, firstCaseId])

  const activeNode = findNode(tree, activeId) || tree[0]
  const breadcrumb = findPath(tree, activeId) || []

  const items = useMemo(() => {
    const children = activeNode?.type === "folder" ? activeNode.children || [] : []
    if (!query.trim()) return children
    const q = query.toLowerCase()
    return children.filter((item) => item.name.toLowerCase().includes(q))
  }, [activeNode, query])

  function toggleExpand(id) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white pt-12 lg:pt-0">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto text-xs text-slate-600 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {breadcrumb.map((node, index) => (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveId(node.id)}
              className="inline-flex max-w-[180px] shrink-0 items-center gap-1 rounded px-1.5 py-1 hover:bg-white sm:max-w-[240px]"
              title={node.name}
            >
              {index > 0 ? <ChevronRight className="size-3 shrink-0 text-slate-400" /> : null}
              <span
                className={cn(
                  "truncate",
                  index === breadcrumb.length - 1 && "font-semibold text-slate-900"
                )}
              >
                {node.name}
              </span>
            </button>
          ))}
        </div>

        <div className="relative min-w-0 flex-1 sm:max-w-56 sm:flex-none">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter in folder..."
            className="h-8 w-full rounded-md border border-slate-200 bg-white pr-2 pl-8 text-xs outline-none focus:border-[var(--eagle-gold-500)] focus:ring-2 focus:ring-[var(--eagle-gold-400)]/25"
          />
        </div>

        <div className="inline-flex shrink-0 rounded-md border border-slate-200 bg-white p-0.5">
          <button
            type="button"
            onClick={() => setView("list")}
            className={cn(
              "inline-flex size-7 items-center justify-center rounded",
              view === "list" ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-100"
            )}
            aria-label="List view"
          >
            <List className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setView("grid")}
            className={cn(
              "inline-flex size-7 items-center justify-center rounded",
              view === "grid" ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-100"
            )}
            aria-label="Grid view"
          >
            <Grid2X2 className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(200px,280px)_minmax(0,1fr)]">
        <aside className="max-h-[40vh] min-h-0 overflow-y-auto border-b border-slate-200 bg-[#f7f9fc] p-2 lg:max-h-none lg:border-r lg:border-b-0">
          <p className="px-2 py-1.5 text-[10px] font-bold tracking-[0.14em] text-slate-400 uppercase">
            Case explorer
          </p>
          {jobs.length === 0 ? (
            <div className="m-2 rounded-xl border border-dashed border-slate-200 bg-white px-3 py-8 text-center">
              <p className="text-sm font-semibold text-slate-800">No cases yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Upload a ZIP to create cases as FIR/Serial - Name - Phone.
              </p>
              <Link
                to="/app/upload"
                className="mt-3 inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--eagle-navy-900)] px-3 text-xs font-semibold text-white"
              >
                <Upload className="size-3.5" />
                Upload ZIP
              </Link>
            </div>
          ) : (
            tree.map((node) => (
              <TreeItem
                key={node.id}
                node={node}
                depth={0}
                activeId={activeId}
                expanded={expanded}
                onToggle={toggleExpand}
                onSelect={setActiveId}
              />
            ))
          )}
        </aside>

        <section className="flex min-h-0 min-w-0 flex-col overflow-hidden">
          {view === "list" ? (
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full table-fixed border-collapse text-left text-sm md:table-auto md:min-w-[640px]">
                <thead className="sticky top-0 z-10 bg-slate-100 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="border-b border-slate-200 px-3 py-2.5 md:w-auto">Name</th>
                    <th className="hidden border-b border-slate-200 px-3 py-2.5 sm:table-cell">
                      Type
                    </th>
                    <th className="border-b border-slate-200 px-3 py-2.5">Size</th>
                    <th className="hidden border-b border-slate-200 px-3 py-2.5 md:table-cell">
                      Modified
                    </th>
                    <th className="border-b border-slate-200 px-3 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-3 py-10 text-center text-sm text-slate-500">
                        {jobs.length === 0
                          ? "No uploaded extractions yet."
                          : "This folder is empty."}
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => {
                      const isFolder = item.type === "folder"
                      const Icon = isFolder ? Folder : fileIcon(item.ext || "")
                      const selected = selectedFileId === item.id
                      return (
                        <tr
                          key={item.id}
                          onClick={() => {
                            if (isFolder) {
                              setActiveId(item.id)
                              setExpanded((prev) => new Set(prev).add(item.id))
                            } else {
                              setSelectedFileId(item.id)
                            }
                          }}
                          onDoubleClick={() => {
                            if (isFolder) setActiveId(item.id)
                          }}
                          className={cn(
                            "cursor-pointer border-b border-slate-100 hover:bg-slate-50",
                            selected && "bg-[rgba(184,144,46,0.08)]"
                          )}
                        >
                          <td className="max-w-0 px-3 py-2.5">
                            <span className="flex min-w-0 items-center gap-2 font-medium text-slate-800">
                              <Icon
                                className={cn(
                                  "size-4 shrink-0",
                                  isFolder ? "text-[var(--eagle-gold-600)]" : "text-slate-500"
                                )}
                              />
                              <span className="truncate" title={item.name}>
                                {item.name}
                              </span>
                            </span>
                          </td>
                          <td className="hidden px-3 py-2.5 text-slate-500 sm:table-cell">
                            {isFolder ? "Folder" : (item.ext || "file").toUpperCase()}
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap text-slate-500">
                            {item.size || "—"}
                          </td>
                          <td className="hidden px-3 py-2.5 whitespace-nowrap text-slate-500 md:table-cell">
                            {item.modified || "—"}
                          </td>
                          <td className="px-3 py-2.5">
                            {item.status ? (
                              <span
                                className={cn(
                                  "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                                  statusTone(item.status)
                                )}
                              >
                                {item.status}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid min-h-0 min-w-0 flex-1 auto-rows-max grid-cols-1 gap-3 overflow-auto p-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => {
                const isFolder = item.type === "folder"
                const Icon = isFolder ? Folder : fileIcon(item.ext || "")
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.name}
                    onClick={() => {
                      if (isFolder) {
                        setActiveId(item.id)
                        setExpanded((prev) => new Set(prev).add(item.id))
                      } else {
                        setSelectedFileId(item.id)
                      }
                    }}
                    className="flex min-w-0 w-full flex-col items-center gap-2 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm hover:border-[var(--eagle-gold-500)] hover:bg-slate-50"
                  >
                    <Icon
                      className={cn(
                        "size-10 shrink-0",
                        isFolder ? "text-[var(--eagle-gold-600)]" : "text-slate-500"
                      )}
                    />
                    <span className="w-full truncate text-xs font-medium text-slate-800">
                      {item.name}
                    </span>
                    <span className="w-full truncate text-[10px] text-slate-400">
                      {item.modified || "—"} · {item.size || "—"}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500">
            {items.length} item{items.length === 1 ? "" : "s"}
          </div>
        </section>
      </div>
    </div>
  )
}
