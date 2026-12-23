import { useEffect, useState } from 'react'
import { ArrowCounterClockwise, HardDrives, Trash, TrashSimple } from '@phosphor-icons/react'
import { useAuth } from '@/hooks/useAuth'
import { useAppTheme } from '@/hooks/useAppTheme'
import {
  permanentlyDeleteTrashItem,
  restoreFromTrash,
  subscribeToTrash,
} from '@/services/firebase/trash'
import { deleteLibraryFile, listLibraryFiles } from '@/services/localStorage/libraryDb'
import { deleteMediaFile, listMediaFiles } from '@/services/localStorage/mediaDb'
import BannerHeader, { PAGE_BANNERS } from '@/components/molecules/BannerHeader/BannerHeader'
import StatCard from '@/components/molecules/StatCard/StatCard'
import WidgetCard from '@/components/molecules/WidgetCard/WidgetCard'
import EmptyState from '@/components/molecules/EmptyState/EmptyState'
import Button from '@/components/atoms/Button/Button'
import Badge from '@/components/atoms/Badge/Badge'
import { getMatteCardStyle } from '@/components/molecules/MatteCard/tones'
import { formatFileSize } from '@/utils/formatFileSize'

export default function Bin() {
  const { user } = useAuth()
  const { dark } = useAppTheme()
  const uid = user?.uid

  const [items, setItems] = useState([])
  const [libFiles, setLibFiles] = useState([])
  const [mediaFiles, setMediaFiles] = useState([])

  const refreshDisk = async () => {
    if (!uid) return
    const [l, m] = await Promise.all([listLibraryFiles(uid), listMediaFiles(uid)])
    setLibFiles(l)
    setMediaFiles(m)
  }

  useEffect(() => {
    if (!uid) return undefined
    const unsub = subscribeToTrash(uid, setItems, () => {})
    refreshDisk().catch(() => {})
    return () => unsub?.()
  }, [uid])

  const libBytes = libFiles.reduce((s, f) => s + (f.size || 0), 0)
  const mediaBytes = mediaFiles.reduce((s, f) => s + (f.size || 0), 0)

  const restoreAll = async () => {
    for (const entry of items) {
      await restoreFromTrash(uid, entry)
    }
  }

  const emptyBin = async () => {
    if (!items.length || !window.confirm('Permanently delete all items in the Bin?')) return
    for (const entry of items) {
      await permanentlyDeleteTrashItem(uid, entry.id)
    }
  }

  const clearLibrary = async () => {
    if (!libFiles.length || !window.confirm('Remove all local Library files?')) return
    for (const f of libFiles) await deleteLibraryFile(f.id)
    await refreshDisk()
  }

  const clearGallery = async () => {
    if (!mediaFiles.length || !window.confirm('Remove all local Gallery files?')) return
    for (const f of mediaFiles) await deleteMediaFile(f.id)
    await refreshDisk()
  }

  return (
    <div className="flex flex-col gap-5">
      <BannerHeader
        image={PAGE_BANNERS.bin}
        icon={<Trash size={24} weight="duotone" />}
        title="Bin & Storage Utility"
        subtitle="Recover deleted workspace items or free up local device storage."
        actions={
          <>
            {items.length > 0 && (
              <Button variant="amber" leftIcon={<ArrowCounterClockwise size={16} weight="duotone" />} onClick={restoreAll}>
                Restore all
              </Button>
            )}
            <Button variant="outline" leftIcon={<TrashSimple size={16} weight="duotone" />} onClick={emptyBin}>
              Empty Bin
            </Button>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard sub="BIN" label="Deleted Items" value={items.length} hint="Recoverable" icon={<Trash size={28} weight="duotone" />} tone="coral" />
        <StatCard sub="LIBRARY" label="Documents" value={formatFileSize(libBytes)} hint={`${libFiles.length} files`} icon={<HardDrives size={28} weight="duotone" />} tone="blue" />
        <StatCard sub="GALLERY" label="Media" value={formatFileSize(mediaBytes)} hint={`${mediaFiles.length} items`} icon={<HardDrives size={28} weight="duotone" />} tone="indigo" />
        <StatCard sub="TOTAL LOCAL" label="Disk Used" value={formatFileSize(libBytes + mediaBytes)} hint="IndexedDB" icon={<HardDrives size={28} weight="duotone" />} tone="sage" />
      </section>

      <WidgetCard
        tone="blue"
        title="Disk Management"
        subtitle="Quickly clear cached local files on this device"
        action={
          <div className="flex flex-wrap gap-2">
            <Button size="xs" variant="neutral" onClick={refreshDisk}>Refresh</Button>
            <Button size="xs" variant="coral" onClick={clearLibrary}>Clear Library ({libFiles.length})</Button>
            <Button size="xs" variant="coral" onClick={clearGallery}>Clear Gallery ({mediaFiles.length})</Button>
          </div>
        }
      >
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div className="flex h-full">
            <div style={{ width: `${libBytes + mediaBytes ? (libBytes / (libBytes + mediaBytes)) * 100 : 0}%`, background: '#3b82f6' }} />
            <div style={{ width: `${libBytes + mediaBytes ? (mediaBytes / (libBytes + mediaBytes)) * 100 : 0}%`, background: '#6366f1' }} />
          </div>
        </div>
      </WidgetCard>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.length === 0 ? (
          <EmptyState icon={<Trash size={28} weight="duotone" />} title="Bin is empty" description="Deleted notes, tasks, and events will appear here." tone="sage" />
        ) : (
          items.map((entry) => {
            const snap = entry.snapshot || {}
            const titleText = snap.title || snap.fileName || snap.name || entry.title || 'Deleted item'
            return (
              <article key={entry.id} className="flex flex-col justify-between gap-3 rounded-2xl p-5" style={getMatteCardStyle('coral', dark)}>
                <div className="flex flex-col gap-2">
                  <Badge tone="coral">{entry.itemType || entry.originalCollection || 'Item'}</Badge>
                  <h3 className="truncate text-base font-bold">{titleText}</h3>
                  {snap.content && <p className="line-clamp-2 text-sm opacity-80">{snap.content}</p>}
                </div>
                <div className="flex items-center justify-between gap-2 pt-3" style={{ borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'}` }}>
                  <Button size="xs" variant="sage" leftIcon={<ArrowCounterClockwise size={13} />} onClick={() => restoreFromTrash(uid, entry)}>
                    Restore
                  </Button>
                  <Button size="xs" variant="coral" leftIcon={<Trash size={13} />} onClick={() => permanentlyDeleteTrashItem(uid, entry.id)}>
                    Delete
                  </Button>
                </div>
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}
