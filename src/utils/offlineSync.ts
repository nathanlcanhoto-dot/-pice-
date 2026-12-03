import { ApiceStorageRoot, ApiceUserData } from '../types/apice';

const IDB_NAME = 'apice_offline_vault_v1';
const IDB_STORE = 'snapshots';
const IDB_KEY = 'root_state';
const OUTBOX_STORAGE_KEY = 'apice_sync_outbox_v1';
const LAST_SYNC_STORAGE_KEY = 'apice_last_sync_v1';

export type SyncEntityType =
  | 'task'
  | 'routine'
  | 'transaction'
  | 'card'
  | 'investment'
  | 'goal'
  | 'workout'
  | 'record'
  | 'photo'
  | 'challenge'
  | 'profile'
  | 'account'
  | 'diet';

export interface SyncQueueItem {
  opId: string;
  userId: string;
  entityType: SyncEntityType;
  entityId: string;
  action: 'upsert' | 'delete';
  updatedAt: number;
}

function openVaultDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function mirrorStoreToIndexedDB(store: ApiceStorageRoot): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(store, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Keep existing localStorage intact without throwing
  } finally {
    db.close();
  }
}

export async function recoverStoreFromIndexedDB(): Promise<ApiceStorageRoot | null> {
  const db = await openVaultDB();
  if (!db) return null;
  try {
    return await new Promise<ApiceStorageRoot | null>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => {
        const res = req.result as ApiceStorageRoot | undefined;
        if (res && res.users && res.activeUserId && res.users[res.activeUserId]) {
          resolve(res);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  } finally {
    db.close();
  }
}

export async function clearIndexedDBVault(): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore cleanup failures
  } finally {
    db.close();
  }
}

export function loadOutboxQueue(): SyncQueueItem[] {
  try {
    const raw = localStorage.getItem(OUTBOX_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOutboxQueue(items: SyncQueueItem[]): void {
  try {
    localStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors safely
  }
}

/**
 * Deduplicates offline mutations by (userId, entityType, entityId) using Last-Write-Wins
 * so repeated edits offline never produce duplicate sync events or XP conflicts.
 */
export function enqueueSyncMutation(
  userId: string,
  entityType: SyncEntityType,
  entityId: string,
  action: 'upsert' | 'delete'
): SyncQueueItem[] {
  const current = loadOutboxQueue();
  const key = `${userId}:${entityType}:${entityId}`;
  const filtered = current.filter(
    (item) => `${item.userId}:${item.entityType}:${item.entityId}` !== key
  );
  const next: SyncQueueItem[] = [
    ...filtered,
    {
      opId: `${key}:${Date.now()}`,
      userId,
      entityType,
      entityId,
      action,
      updatedAt: Date.now(),
    },
  ];
  saveOutboxQueue(next);
  return next;
}

export function loadLastSyncedAt(): string | null {
  try {
    return localStorage.getItem(LAST_SYNC_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveLastSyncedAt(iso: string): void {
  try {
    localStorage.setItem(LAST_SYNC_STORAGE_KEY, iso);
  } catch {
    // Safe fallback
  }
}

/**
 * Deduplicates any collection arrays by ID and XP events by unique sourceKey
 * to guarantee zero conflicts or duplicate XP when reconciling after offline sessions.
 */
export function deduplicateUserData(user: ApiceUserData): ApiceUserData {
  const seenXpKeys = new Set<string>();
  const uniqueXpHistory = user.xpHistory.filter((ev) => {
    if (seenXpKeys.has(ev.sourceKey)) return false;
    seenXpKeys.add(ev.sourceKey);
    return true;
  });

  const dedupeById = <T extends { id: string }>(arr: T[]): T[] => {
    const seen = new Set<string>();
    return arr.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  };

  return {
    ...user,
    tasks: dedupeById(user.tasks),
    transactions: dedupeById(user.transactions),
    cards: dedupeById(user.cards),
    investments: dedupeById(user.investments),
    goals: dedupeById(user.goals),
    workouts: dedupeById(user.workouts),
    personalRecords: dedupeById(user.personalRecords),
    progressPhotos: dedupeById(user.progressPhotos),
    challenges: dedupeById(user.challenges),
    xpHistory: uniqueXpHistory,
    diet: user.diet
      ? {
          ...user.diet,
          meals: dedupeById(user.diet.meals ?? []),
          weightLogs: dedupeById(user.diet.weightLogs ?? []),
        }
      : undefined,
  };
}
