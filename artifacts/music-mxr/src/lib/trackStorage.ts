/**
 * Persistent Audio & Library Storage using native browser IndexedDB.
 * Handles storage of audio Blobs/Files so user-loaded music survives page refreshes and app restarts.
 */

const DB_NAME = "MusicMXR_DB";
const DB_VERSION = 1;
const STORE_AUDIO = "audio_files";
const STORE_META = "library_meta";

export interface StoredAudioRecord {
  id: string;
  name: string;
  blob: Blob;
  type: string;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB not available"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_AUDIO)) {
        db.createObjectStore(STORE_AUDIO, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Save an audio file/blob associated with a track ID */
export async function saveAudioBlob(id: string, name: string, blob: Blob): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, "readwrite");
      const store = tx.objectStore(STORE_AUDIO);
      store.put({ id, name, blob, type: blob.type || "audio/mpeg" });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("[trackStorage] Failed to save audio blob:", err);
  }
}

/** Retrieve an audio file/blob by track ID */
export async function getAudioBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, "readonly");
      const store = tx.objectStore(STORE_AUDIO);
      const req = store.get(id);
      req.onsuccess = () => {
        const res = req.result as StoredAudioRecord | undefined;
        resolve(res ? res.blob : null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

/** Remove an audio file from IndexedDB */
export async function removeAudioBlob(id: string): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, "readwrite");
      tx.objectStore(STORE_AUDIO).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {}
}

/** Save arbitrary metadata (e.g. tree, tracks, deck states) */
export async function saveMeta<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_META, "readwrite");
      tx.objectStore(STORE_META).put({ key, value });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn(`[trackStorage] Failed to save meta for ${key}:`, err);
  }
}

/** Load metadata by key */
export async function getMeta<T>(key: string): Promise<T | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_META, "readonly");
      const req = tx.objectStore(STORE_META).get(key);
      req.onsuccess = () => {
        const res = req.result;
        resolve(res ? (res.value as T) : null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}
