import { openDB, IDBPDatabase } from 'idb';

const DB_NAME = 'data-reef-db';
const DB_VERSION = 1;

export interface MetricStore {
  id: string;
  source: string;
  value: number;
  timestamp: number;
  countryCode: string;
  indicatorId: string;
}

let dbPromise: Promise<IDBPDatabase> | null = null;

export const getDB = () => {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('metrics')) {
          const store = db.createObjectStore('metrics', { keyPath: 'id' });
          store.createIndex('by-source', 'source');
          store.createIndex('by-indicator', 'indicatorId');
        }
        if (!db.objectStoreNames.contains('verification_logs')) {
          db.createObjectStore('verification_logs', { keyPath: 'id', autoIncrement: true });
        }
      },
    });
  }
  return dbPromise;
};

export const saveMetric = async (metric: MetricStore) => {
  const db = await getDB();
  return db.put('metrics', metric);
};

export const getMetricsByIndicator = async (indicatorId: string) => {
  const db = await getDB();
  return db.getAllFromIndex('metrics', 'by-indicator', indicatorId);
};

export const clearOldData = async (maxAgeDays = 7) => {
  const db = await getDB();
  const tx = db.transaction('metrics', 'readwrite');
  const store = tx.objectStore('metrics');
  const cursor = await store.openCursor();
  const now = Date.now();
  const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;

  while (cursor) {
    if (now - cursor.value.timestamp > maxAgeMs) {
      await cursor.delete();
    }
    await cursor.continue();
  }
};
