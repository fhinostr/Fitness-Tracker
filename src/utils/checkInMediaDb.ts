export type CheckInPose = 'Front' | 'Side' | 'Back' | 'Video / Lift';

export interface CheckInMediaItem {
  id: string;
  kind: 'image' | 'video';
  pose: CheckInPose;
  mimeType: string;
  blob: Blob;
  createdAt: string;
}

export interface WeeklyCheckInRecord {
  id: string;
  accountId: string;
  weekNumber: number;
  dateIso: string;
  weightLbs?: number;
  notes: string;
  media: CheckInMediaItem[];
  createdAt: string;
}

const DB_NAME = 'bench275_checkins_db_v1';
const STORE_NAME = 'checkins';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onerror = () => reject(req.error);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('accountId', 'accountId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
  });
}

export async function listCheckInsForAccount(
  accountId: string
): Promise<WeeklyCheckInRecord[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('accountId');
    const req = index.getAll(accountId);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const items = (req.result as WeeklyCheckInRecord[]) ?? [];
      items.sort((a, b) => b.dateIso.localeCompare(a.dateIso) || b.createdAt.localeCompare(a.createdAt));
      resolve(items);
    };
  });
}

export async function saveCheckInRecord(
  record: WeeklyCheckInRecord
): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(record);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve();
  });
}

export async function deleteCheckInRecord(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve();
  });
}
