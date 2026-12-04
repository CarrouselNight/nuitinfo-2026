export const STORAGE_KEY = "museum-leaderboard";
export const MAX_SCORES = 10;

export function defaultStorage(env = globalThis) {
  try {
    return env.localStorage ?? null;
  } catch {
    return null;
  }
}

function sortAndTrim(entries) {
  return [...entries]
    .filter((item) => item && typeof item.pseudo === "string" && typeof item.score === "number")
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_SCORES);
}

function writeLocal(storage, entries) {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignorer si le stockage local est plein ou bloqué
  }
}

export function loadScores(storage) {
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sortAndTrim(parsed) : [];
  } catch {
    return [];
  }
}

export function saveScore(storage, entry) {
  const next = sortAndTrim([...loadScores(storage), entry]);
  writeLocal(storage, next);
  return next;
}

export async function fetchServerScores(storage) {
  try {
    if (typeof fetch !== "function") return loadScores(storage);
    const res = await fetch("/api/scores");
    if (!res || !res.ok) return loadScores(storage);
    const data = await res.json();
    if (!Array.isArray(data)) return loadScores(storage);
    const sorted = sortAndTrim(data);
    writeLocal(storage, sorted);
    return sorted;
  } catch {
    return loadScores(storage);
  }
}

export async function postServerScore(storage, entry) {
  try {
    if (typeof fetch !== "function") return loadScores(storage);
    const res = await fetch("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    });
    if (!res || !res.ok) return loadScores(storage);
    const data = await res.json();
    if (!Array.isArray(data)) return loadScores(storage);
    const sorted = sortAndTrim(data);
    writeLocal(storage, sorted);
    return sorted;
  } catch {
    return loadScores(storage);
  }
}