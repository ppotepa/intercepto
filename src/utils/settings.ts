/**
 * Settings manager using IndexedDB for persistent configuration
 * Stores theme, color scheme, and other user preferences
 */

export type ColorScheme = "light" | "dark" | "bw";

export interface InterceptoSettings {
  colorScheme: ColorScheme;
  timestamp: number;
}

const DB_NAME = "InterceptoDB";
const DB_VERSION = 1;
const STORE_NAME = "Intercepto";

export class SettingsManager {
  private db: IDBDatabase | null = null;
  private initialized: Promise<void>;

  constructor() {
    this.initialized = this.init();
  }

  private async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error("Failed to open IndexedDB");
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
    });
  }

  private async ensureReady(): Promise<void> {
    await this.initialized;
    if (!this.db) {
      throw new Error("IndexedDB not initialized");
    }
  }

  async setColorScheme(scheme: ColorScheme): Promise<void> {
    await this.ensureReady();
    const settings: InterceptoSettings = {
      colorScheme: scheme,
      timestamp: Date.now(),
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put({ ...settings, id: "colorScheme" });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getColorScheme(): Promise<ColorScheme> {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get("colorScheme");

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result as InterceptoSettings | undefined;
        resolve(result?.colorScheme || "light");
      };
    });
  }

  async clearSettings(): Promise<void> {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
}

// Singleton instance
export const settingsManager = new SettingsManager();
