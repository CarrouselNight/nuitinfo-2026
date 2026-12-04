import { trierClassement } from "../utils.js";

export const STORAGE_KEY = "museum-leaderboard";
export const MAX_SCORES = 10;

export function defaultStorage(root = globalThis) {
  try {
    return root.localStorage ?? null;
  } catch {
    return null;
  }
}

export function loadScores(storage) {
  try {
    const list = JSON.parse(storage?.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function write(storage, scores) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(scores));
    return true;
  } catch {
    return false;
  }
}

export function saveScore(storage, entry) {
  const scores = trierClassement([...loadScores(storage), entry]).slice(0, MAX_SCORES);
  if (storage) write(storage, scores);
  return scores;
}
