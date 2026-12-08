import { useSyncExternalStore } from 'react';
import { fresh, linkLooked, linkMore, rollover } from './engine.js';

const KEY = 'ursului:state';
const API = 'ursului:apikey';
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };

const merge = (o) => { const f = fresh(); return { ...f, ...o, settings: { ...f.settings, ...o?.settings } }; };
let state;
try { state = merge(JSON.parse(read(KEY) || '{}')); } catch { state = fresh(); }
const subs = new Set();

export const get = () => state;
linkLooked(() => state.looked);
if (typeof window !== 'undefined') fetch('./dict/more.json').then((r) => r.json()).then((d) => { linkMore(d); subs.forEach((f) => f()); }).catch(() => {});
export function update(fn) {
  const next = structuredClone(state);
  const out = fn(next);
  state = next;
  write(KEY, JSON.stringify(state));
  subs.forEach((f) => f());
  return out;
}
export const replace = (s) => update((d) => { Object.keys(d).forEach((k) => delete d[k]); Object.assign(d, merge(s)); });
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, get);
export const checkWeek = () => update((s) => rollover(s));

// Der API-Key liegt getrennt vom Spielstand und landet nie im Backup.
export const getKey = () => read(API) || '';
export const setKey = (v) => write(API, v || null);

/* Aufnahmen in IndexedDB, Schlüssel = rumänischer Satz */
const db = () => new Promise((ok, no) => {
  const r = indexedDB.open('ursului', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('clips');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function tx(mode, fn) {
  const d = await db();
  return new Promise((ok, no) => {
    const t = d.transaction('clips', mode);
    const r = fn(t.objectStore('clips'));
    t.oncomplete = () => { d.close(); ok(r.result); };
    t.onerror = t.onabort = () => { d.close(); no(t.error); };
  });
}
export const clips = {
  keys: () => tx('readonly', (s) => s.getAllKeys()),
  get: (k) => tx('readonly', (s) => s.get(k)),
  put: (k, buf, type) => tx('readwrite', (s) => s.put({ buf, type }, k)),
  del: (k) => tx('readwrite', (s) => s.delete(k)),
};
