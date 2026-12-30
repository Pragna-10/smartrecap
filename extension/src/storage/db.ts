import { DEMO_MEETING, DEMO_MEETING_ID } from '../../../shared/demoData';
import type { MeetingRecord } from '../../../shared/types';

const DB_NAME = 'smartrecap_db';
const DB_VERSION = 1;
const STORE_MEETINGS = 'meetings';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_MEETINGS)) {
        const store = db.createObjectStore(STORE_MEETINGS, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
        store.createIndex('originalLanguage', 'originalLanguage', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveMeeting(meeting: MeetingRecord): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MEETINGS, 'readwrite');
    tx.objectStore(STORE_MEETINGS).put({
      ...meeting,
      updatedAt: new Date().toISOString(),
    });
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save meeting'));
    };
  });
}

export async function getMeetingById(id: string): Promise<MeetingRecord | undefined> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MEETINGS, 'readonly');
    const req = tx.objectStore(STORE_MEETINGS).get(id);
    req.onsuccess = () => {
      db.close();
      resolve(req.result as MeetingRecord | undefined);
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error('Failed to read meeting'));
    };
  });
}

export async function listMeetings(): Promise<MeetingRecord[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MEETINGS, 'readonly');
    const req = tx.objectStore(STORE_MEETINGS).getAll();
    req.onsuccess = () => {
      db.close();
      const items = (req.result as MeetingRecord[]) ?? [];
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      resolve(items);
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error('Failed to list meetings'));
    };
  });
}

export async function deleteMeeting(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MEETINGS, 'readwrite');
    tx.objectStore(STORE_MEETINGS).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to delete meeting'));
    };
  });
}

export async function clearAllMeetings(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MEETINGS, 'readwrite');
    tx.objectStore(STORE_MEETINGS).clear();
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to clear meetings'));
    };
  });
}

export async function ensureDemoMeetingSeeded(): Promise<MeetingRecord> {
  const existing = await getMeetingById(DEMO_MEETING_ID);
  if (existing) return existing;
  await saveMeeting(DEMO_MEETING);
  return DEMO_MEETING;
}

export async function purgeExpiredMeetings(retentionDays: number): Promise<number> {
  if (retentionDays <= 0) return 0;
  const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  const all = await listMeetings();
  let deleted = 0;
  for (const m of all) {
    if (!m.isDemo && new Date(m.createdAt).getTime() < cutoff) {
      await deleteMeeting(m.id);
      deleted += 1;
    }
  }
  return deleted;
}
