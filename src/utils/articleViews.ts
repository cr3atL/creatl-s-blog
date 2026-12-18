import { fetchCounterData } from '@vercount/core';

const viewWindowMs = 30 * 60_000;
// A reload can interrupt a response after Vercount has already counted the visit.
const pendingWindowMs = 10_000;
const stores = ['localStorage', 'sessionStorage'] as const;
type Visit = { at: number; views: number | null };
const inFlight = new Map<string, Promise<number | null>>();

function recentVisit(key: string): Visit | undefined {
  for (const storage of stores) {
    try {
      const raw = window[storage].getItem(key);
      if (!raw) continue;
      const visit: Visit = JSON.parse(raw);
      if (!Number.isSafeInteger(visit?.at)) continue;
      const { views, at } = visit;
      if (views !== null && (!Number.isSafeInteger(views) || views <= 0)) continue;
      const age = Date.now() - at;
      if (age >= 0 && age < (views === null ? pendingWindowMs : viewWindowMs)) return visit;
    } catch { /* Storage may be disabled or the record malformed. */ }
  }
}

function saveVisit(key: string, visit: Visit | null) {
  for (const storage of stores) {
    try {
      if (visit) {
        window[storage].setItem(key, JSON.stringify(visit));
        return;
      }
      window[storage].removeItem(key);
    } catch { /* Fall back to tab storage if available. */ }
  }
}

async function readOrCount(key: string, path: string) {
  const cached = recentVisit(key);
  if (cached) return cached.views;

  const url = new URL(path, window.location.origin).href;
  saveVisit(key, { at: Date.now(), views: null });
  const data = await fetchCounterData({ url }).catch(() => null);
  if (!data || !Number.isSafeInteger(data.page_pv) || data.page_pv <= 0) {
    saveVisit(key, null);
    return null;
  }
  saveVisit(key, { at: Date.now(), views: data.page_pv });
  return data.page_pv;
}

async function visitWithLock(key: string, path: string) {
  // Check the cache inside the lock so tabs opening the same article share one visit.
  if (navigator.locks) {
    try {
      return await navigator.locks.request(key, () => readOrCount(key, path));
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'SecurityError')) throw error;
    }
  }
  return readOrCount(key, path);
}

export function getArticleViews(path: string) {
  const key = 'creatl.articleViews:' + path;
  const pending = inFlight.get(key);
  if (pending) return pending;

  const result = visitWithLock(key, path).finally(() => inFlight.delete(key));
  inFlight.set(key, result);
  return result;
}
