import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Books,
  CloudArrowUp,
  DownloadSimple,
  FileDoc,
  FilePdf,
  FileText,
  HardDrives,
  Trash,
} from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import { deleteLibraryFile, listLibraryFiles, saveLibraryFile } from '@/services/localStorage/libraryDb'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import StatCard from '@/components/molecules/StatCard/StatCard'
import WidgetCard from '@/components/molecules/WidgetCard/WidgetCard'
import SearchToolbar from '@/components/molecules/SearchToolbar/SearchToolbar'
import EmptyState from '@/components/molecules/EmptyState/EmptyState'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'
import { formatFileSize } from '@/utils/formatFileSize'

function fileKind(file) {
  const n = String(file.name || '').toLowerCase()
  const t = String(file.type || '').toLowerCase()
  if (t.includes('pdf') || n.endsWith('.pdf')) return 'PDF'
  if (t.includes('word') || n.endsWith('.doc') || n.endsWith('.docx')) return 'Docs'
  if (t.startsWith('text/') || n.endsWith('.txt') || n.endsWith('.md')) return 'Notes'
  return 'Other'
}

export default function Library() {
  const { user } = useAuth()
  const { dark } = useAppTheme()
  const uid = user?.uid
  const inputRef = useRef(null)

  const [files, setFiles] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const refresh = async () => {
    if (!uid) return
    const rows = await listLibraryFiles(uid)
    setFiles(rows)
  }

  useEffect(() => { refresh().catch(() => {}) }, [uid])

  const handleFiles = async (fileList) => {
    if (!uid || !fileList?.length) return
    for (const f of Array.from(fileList)) {
      await saveLibraryFile(uid, f)
    }
    await refresh()
  }

  const totalBytes = files.reduce((sum, f) => sum + (f.size || 0), 0)
  const pdfCount = files.filter((f) => fileKind(f) === 'PDF').length
  const docCount = files.filter((f) => fileKind(f) === 'Docs').length
  const noteCount = files.filter((f) => fileKind(f) === 'Notes').length

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return files
      .filter((f) => filter === 'All' || fileKind(f) === filter)
      .filter((f) => !q || String(f.name || '').toLowerCase().includes(q))
  }, [files, search, filter])

  return (
    <div className="flex flex-col gap-5">
      <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => { handleFiles(e.target.files); e.target.value = '' }} />

      <BannerHeader
        image={PAGE_BANNERS.library}
        icon={<Books size={24} weight="duotone" />}
        title="My Library"
        subtitle="Keep your PDFs, Word docs, and text notes organized privately on this device."
        actions={
          <Button variant="amber" leftIcon={<CloudArrowUp size={16} weight="duotone" />} onClick={() => inputRef.current?.click()}>
            Add New
          </Button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard sub="DOCUMENTS" label="PDFs" value={pdfCount} hint="Stored locally" icon={<FilePdf size={28} weight="duotone" />} tone="coral" />
        <StatCard sub="OFFICE" label="Docs" value={docCount} hint="Word & drafts" icon={<FileDoc size={28} weight="duotone" />} tone="blue" />
        <StatCard sub="TEXT" label="Notes" value={noteCount} hint="TXT & Markdown" icon={<FileText size={28} weight="duotone" />} tone="sage" />
        <StatCard sub="STORAGE" label="Used" value={formatFileSize(totalBytes)} hint={`${files.length} total files`} icon={<HardDrives size={28} weight="duotone" />} tone="indigo" />
      </section>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files) }}
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition-colors hover:opacity-90"
        style={{
          backgroundColor: dark ? 'rgba(120,86,30,0.16)' : '#fcf7ec',
          borderColor: dark ? 'rgba(234,191,108,0.40)' : '#e5d0a1',
        }}
      >
        <CloudArrowUp size={28} weight="duotone" className="text-amber-500" />
        <p className="text-sm font-semibold">Click to upload or drag & drop documents here</p>
      </div>

      <SearchToolbar
        value={search}
        onChange={setSearch}
        placeholder="Search library files…"
        filters={['All', 'PDF', 'Docs', 'Notes', 'Other']}
        activeFilter={filter}
        onFilter={setFilter}
        tone="blue"
      />

      <WidgetCard tone="sage" title="Library Files" subtitle={`${filtered.length} shown`}>
        {filtered.length === 0 ? (
          <EmptyState icon={<Books size={28} weight="duotone" />} title="No files yet" description="Upload a PDF, Word document, or text file to start your private library." tone="sage" />
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((f) => {
              const kind = fileKind(f)
              const url = f.blob ? URL.createObjectURL(f.blob) : '#'
              return (
                <div
                  key={f.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3"
                  style={{
                    backgroundColor: dark ? 'rgba(15,23,42,0.42)' : 'rgba(255,255,255,0.78)',
                    border: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'}`,
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{f.name}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge tone={kind === 'PDF' ? 'coral' : kind === 'Docs' ? 'blue' : 'sage'}>{kind}</Badge>
                      <span className="text-xs opacity-75">{formatFileSize(f.size || 0)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {f.blob && (
                      <Button size="icon" variant="neutral" href={url} download={f.name} aria-label="Download" leftIcon={<DownloadSimple size={14} />} />
                    )}
                    <Button size="icon" variant="coral" aria-label="Delete" onClick={async () => { await deleteLibraryFile(f.id); await refresh() }} leftIcon={<Trash size={14} />} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </WidgetCard>
    </div>
  )
}
