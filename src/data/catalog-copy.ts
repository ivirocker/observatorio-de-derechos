export const catalogLifetimeMs = 7 * 24 * 60 * 60 * 1000;

export function isCatalogCopyCurrent(syncedAt: number, now: number): boolean {
  return Number.isFinite(syncedAt) && syncedAt <= now && now - syncedAt < catalogLifetimeMs;
}

export interface CatalogCopy {
  requestedAt: number;
  syncedAt: number;
  files: Record<string, unknown>;
  hashes?: Record<string, string>;
}

function openCopies(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('observatorio-de-derechos', 1);
    let blocked = false;
    request.onupgradeneeded = () => { request.result.createObjectStore('catalogs'); };
    request.onblocked = () => { blocked = true; reject(new Error('El almacenamiento local está bloqueado.')); };
    request.onsuccess = () => { if (blocked) request.result.close(); else resolve(request.result); };
    request.onerror = () => reject(request.error);
  });
}

async function readAndUpdate<T>(scope: string, operation: (copy: CatalogCopy | undefined, store: IDBObjectStore) => T): Promise<T> {
  const database = await openCopies();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction('catalogs', 'readwrite');
      const store = transaction.objectStore('catalogs');
      const request = store.get(scope);
      let result: T;
      request.onsuccess = () => { result = operation(request.result as CatalogCopy | undefined, store); };
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export function saveCatalogCopy(scope: string, next: CatalogCopy): Promise<void> {
  return readAndUpdate(scope, (previous, store) => {
    if (!previous || previous.requestedAt <= next.requestedAt) store.put(next, scope);
  });
}

export function readCatalogCopy(scope: string, now: number): Promise<CatalogCopy | 'expired' | undefined> {
  return readAndUpdate(scope, (copy, store) => {
    if (!copy) return undefined;
    if (!isCatalogCopyCurrent(copy.syncedAt, now)) {
      store.delete(scope);
      return 'expired';
    }
    return copy;
  });
}
