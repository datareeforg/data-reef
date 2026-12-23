/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { openDB, IDBPDatabase } from 'idb';

const DB_NAME = 'DataReefObservatory';
const STORE_NAME = 'dashboardCache';

export async function getCache() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore(STORE_NAME);
    },
  });
}

export async function setItem(key: string, value: any) {
  const db = await getCache();
  return db.put(STORE_NAME, value, key);
}

export async function getItem(key: string) {
  const db = await getCache();
  return db.get(STORE_NAME, key);
}
