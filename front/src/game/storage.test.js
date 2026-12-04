import { describe, it, expect, vi } from "vitest";
import { STORAGE_KEY, MAX_SCORES, defaultStorage, loadScores, saveScore } from "./storage";

function makeStorage(initial) {
  const data = new Map(initial ? [[STORAGE_KEY, initial]] : []);
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe("defaultStorage", () => {
  it("renvoie le stockage de l'environnement", () => {
    const fake = {};
    expect(defaultStorage({ localStorage: fake })).toBe(fake);
  });

  it("renvoie null quand il n'existe pas", () => {
    expect(defaultStorage({})).toBeNull();
  });

  it("renvoie null quand l'accès est bloqué", () => {
    const blocked = {
      get localStorage() {
        throw new Error("bloqué");
      },
    };
    expect(defaultStorage(blocked)).toBeNull();
  });

  it("utilise l'environnement global par défaut", () => {
    expect(() => defaultStorage()).not.toThrow();
  });
});

describe("loadScores", () => {
  it("renvoie une liste vide quand rien n'est enregistré", () => {
    expect(loadScores(makeStorage())).toEqual([]);
  });

  it("renvoie une liste vide sans stockage", () => {
    expect(loadScores(null)).toEqual([]);
  });

  it("ignore un contenu illisible", () => {
    expect(loadScores(makeStorage("pas du json"))).toEqual([]);
  });

  it("ignore un contenu qui n'est pas une liste", () => {
    expect(loadScores(makeStorage('{"a":1}'))).toEqual([]);
  });

  it("ignore une lecture qui échoue", () => {
    const broken = { getItem: () => { throw new Error("échec"); } };
    expect(loadScores(broken)).toEqual([]);
  });

  it("relit les scores enregistrés", () => {
    const stored = JSON.stringify([{ pseudo: "Ana", score: 10, at: 1 }]);
    expect(loadScores(makeStorage(stored))).toEqual([{ pseudo: "Ana", score: 10, at: 1 }]);
  });
});

describe("saveScore", () => {
  it("trie par score décroissant et enregistre", () => {
    const storage = makeStorage();
    saveScore(storage, { pseudo: "Ana", score: 10, at: 1 });
    const result = saveScore(storage, { pseudo: "Bob", score: 90, at: 2 });
    expect(result.map((e) => e.pseudo)).toEqual(["Bob", "Ana"]);
    expect(JSON.parse(storage.getItem(STORAGE_KEY))).toEqual(result);
  });

  it("ne garde que les meilleurs scores", () => {
    const storage = makeStorage();
    let result = [];
    for (let i = 0; i < MAX_SCORES + 2; i++) {
      result = saveScore(storage, { pseudo: `J${i}`, score: i, at: i });
    }
    expect(result).toHaveLength(MAX_SCORES);
    expect(result[0].score).toBe(MAX_SCORES + 1);
  });

  it("fonctionne sans stockage", () => {
    expect(saveScore(null, { pseudo: "Ana", score: 5, at: 1 })).toHaveLength(1);
  });

  it("renvoie quand même le classement si l'écriture échoue", () => {
    const setItem = vi.fn(() => { throw new Error("plein"); });
    const result = saveScore({ getItem: () => null, setItem }, { pseudo: "Ana", score: 5, at: 1 });
    expect(setItem).toHaveBeenCalled();
    expect(result).toHaveLength(1);
  });
});
