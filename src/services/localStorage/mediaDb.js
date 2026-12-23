const DB_NAME = 'memoir-media'
const STORE_NAME = 'items'

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function withStore(mode, callback) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode)
    const request = callback(transaction.objectStore(STORE_NAME))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    transaction.oncomplete = () => db.close()
    transaction.onerror = () => { db.close(); reject(transaction.error) }
  })
}

export function saveMediaFile(uid, file) {
  const record = {
    id: `${uid}:${crypto.randomUUID()}`,
    uid,
    name: file.name,
    type: file.type,
    size: file.size,
    updatedAt: Date.now(),
    blob: file,
  }
  return withStore('readwrite', (store) => store.put(record)).then(() => record)
}

export async function listMediaFiles(uid) {
  const records = await withStore('readonly', (store) => store.getAll())
  return records.filter((record) => record.uid === uid).sort((a, b) => b.updatedAt - a.updatedAt)
}

export function deleteMediaFile(id) {
  return withStore('readwrite', (store) => store.delete(id))
}
