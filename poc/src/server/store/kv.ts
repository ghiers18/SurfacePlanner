// Minimal key-value port. Handlers depend on this interface, not on Netlify Blobs, so
// moving to a database later is an adapter swap. See docs/plan-zip-tool.md §7.1.

import { getStore } from "@netlify/blobs";

export interface KvStore {
  /** The stored JSON value, or null when the key doesn't exist. */
  get(key: string): Promise<unknown | null>;
  setJSON(key: string, value: unknown): Promise<void>;
  /** All keys that start with `prefix`. */
  list(prefix: string): Promise<string[]>;
  delete(key: string): Promise<void>;
}

/** A Netlify Blobs store with strong consistency (read-your-writes, needed for dedupe). */
export function blobsStore(name: string): KvStore {
  const store = getStore({ name, consistency: "strong" });
  return {
    async get(key) {
      return (await store.get(key, { type: "json" })) ?? null;
    },
    async setJSON(key, value) {
      await store.setJSON(key, value);
    },
    async list(prefix) {
      const keys: string[] = [];
      for await (const page of store.list({ prefix, paginate: true })) {
        for (const blob of page.blobs) keys.push(blob.key);
      }
      return keys;
    },
    async delete(key) {
      await store.delete(key);
    },
  };
}
