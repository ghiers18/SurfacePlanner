// In-memory KvStore for tests. Not part of the app bundle or the typecheck.

import type { KvStore } from "../server/store/kv.ts";

export interface MemoryKv extends KvStore {
  /** Direct view of the stored values, for assertions. */
  readonly data: Map<string, unknown>;
}

export function createMemoryKv(): MemoryKv {
  const data = new Map<string, unknown>();
  return {
    data,
    async get(key) {
      return data.has(key) ? JSON.parse(JSON.stringify(data.get(key))) : null;
    },
    async setJSON(key, value) {
      data.set(key, JSON.parse(JSON.stringify(value)));
    },
    async list(prefix) {
      return [...data.keys()].filter((k) => k.startsWith(prefix)).sort();
    },
    async delete(key) {
      data.delete(key);
    },
  };
}
