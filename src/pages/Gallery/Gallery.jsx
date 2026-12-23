import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowSquareOut,
  Books,
  DownloadSimple,
  Images,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import { deleteMediaFile, listMediaFiles, saveMediaFile } from '@/services/localStorage/mediaDb'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import SearchToolbar from '@/components/molecules/SearchToolbar/SearchToolbar'
import EmptyState from '@/components/molecules/EmptyState/EmptyState'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'
import { formatFileSize } from '@/utils/formatFileSize'

function mediaKind(item) {
  const t = String(item.type || '').toLowerCase()
  if (t.startsWith('image/')) return 'Photos'
  if (t.startsWith('video/')) return 'Videos'
  if (t.startsWith('audio/')) return 'Audio'
  return 'Other'
}

export default function Gallery() {
  const { user } = useAuth()
  const { dark } = useAppTheme()
  const uid = user?.uid
  const inputRef = useRef(null)

  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const refresh = async () => {
    if (!uid) return
    const rows = await listMediaFiles(uid)
    setItems(rows)
  }

  useEffect(() => { refresh().catch(() => {}) }, [uid])

  const handleUpload = async (fileList) => {
    if (!uid || !fileList?.length) return
    for (const f of Array.from(fileList)) {
      await saveMediaFile(uid, f)
    }
    await refresh()
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items
      .filter((i) => filter === 'All' || mediaKind(i) === filter)
      .filter((i) => !q || String(i.name || '').toLowerCase().includes(q))
  }, [items, search, filter])

  return (
    <div className="flex flex-col gap-5">
      <input ref={inputRef} type="file" multiple accept="image/*,video/*,audio/*" className="hidden" onChange={(e) => { handleUpload(e.target.files); e.target.value = '' }} />

      <BannerHeader
        image={PAGE_BANNERS.gallery}
        icon={<Images size={24} weight="duotone" />}
        title="Gallery"
        subtitle="Store photos, voice notes, and short clips privately on this device."
        actions={
          <>
            <Button to="/library" variant="outline" leftIcon={<Books size={16} weight="duotone" />}>
              My Library
            </Button>
            <Button variant="amber" leftIcon={<UploadSimple size={16} weight="duotone" />} onClick={() => inputRef.current?.click()}>
              Upload Media
            </Button>
          </>
        }
      />

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); handleUpload(e.dataTransfer.files) }}
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center"
        style={{
          backgroundColor: dark ? 'rgba(67,50,128,0.18)' : '#f3f1fb',
          borderColor: dark ? 'rgba(167,152,232,0.40)' : '#c7c0e8',
        }}
      >
        <UploadSimple size={28} weight="duotone" className="text-indigo-400" />
        <p className="text-sm font-semibold">Click to upload or drag & drop photos, videos, or audio</p>
      </div>

      <SearchToolbar
        value={search}
        onChange={setSearch}
        placeholder="Search gallery…"
        filters={['All', 'Photos', 'Videos', 'Audio', 'Other']}
        activeFilter={filter}
        onFilter={setFilter}
        tone="indigo"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Images size={28} weight="duotone" />}
            title="No media yet"
            description="Upload photos, voice memos, or videos to see them here."
            tone="indigo"
            action={<Button variant="amber" onClick={() => inputRef.current?.click()}>Choose files</Button>}
          />
        ) : (
          filtered.map((item) => {
            const kind = mediaKind(item)
            const url = item.blob ? URL.createObjectURL(item.blob) : '#'
            return (
              <article key={item.id} className="flex flex-col overflow-hidden rounded-2xl" style={getMatteCardStyle('blue', dark)}>
                <div className="relative flex h-40 items-center justify-center overflow-hidden bg-slate-900/10">
                  {kind === 'Photos' && item.blob && <img src={url} alt={item.name} className="h-full w-full object-cover" />}
                  {kind === 'Videos' && item.blob && <video src={url} controls className="h-full w-full object-cover" />}
                  {kind === 'Audio' && item.blob && <audio src={url} controls className="w-full px-3" />}
                  {kind === 'Other' && <Images size={36} weight="duotone" className="opacity-50" />}
                  <span className="absolute left-2.5 top-2.5"><Badge tone="indigo">{kind}</Badge></span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                  <div>
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p className="text-xs opacity-70">{formatFileSize(item.size || 0)}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2" style={{ borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)'}` }}>
                    <div className="flex items-center gap-1.5">
                      <Button size="xs" variant="blue" href={url} target="_blank" rel="noreferrer" leftIcon={<ArrowSquareOut size={13} />}>Open</Button>
                      <Button size="icon" variant="neutral" href={url} download={item.name} aria-label="Download" leftIcon={<DownloadSimple size={14} />} />
                    </div>
                    <Button size="icon" variant="coral" aria-label="Remove" onClick={async () => { await deleteMediaFile(item.id); await refresh() }} leftIcon={<Trash size={14} />} />
                  </div>
                </div>
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}
