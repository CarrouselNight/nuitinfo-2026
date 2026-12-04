import { describe, it, expect, vi, afterEach } from "vitest";
import { isMuted, setMuted, resetAudioContext, playSound } from "./sound";
import { STORAGE_KEY, fetchServerScores, postServerScore } from "./storage";

function mockAudioContext() {
  const osc = {
    type: "",
    frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
  const gain = {
    gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
    connect: vi.fn(),
  };
  const ctx = {
    currentTime: 0,
    state: "suspended",
    destination: {},
    resume: vi.fn(),
    createOscillator: vi.fn(() => osc),
    createGain: vi.fn(() => gain),
  };
  return { Ctx: vi.fn(() => ctx), ctx, osc };
}

afterEach(() => {
  setMuted(false);
  resetAudioContext();
  vi.unstubAllGlobals();
});

describe("sound", () => {
  it("ignore la lecture sans AudioContext ou quand le son est coupé", () => {
    expect(playSound("laser")).toBe(false);
    const { Ctx } = mockAudioContext();
    vi.stubGlobal("AudioContext", Ctx);

    setMuted(true);
    expect(isMuted()).toBe(true);
    expect(playSound("laser")).toBe(false);

    setMuted(false);
    expect(playSound("inexistant")).toBe(false);
  });

  it("joue chaque effet sonore via Web Audio API", () => {
    const { Ctx, ctx, osc } = mockAudioContext();
    vi.stubGlobal("AudioContext", Ctx);

    for (const cue of ["laser", "guard", "wall", "door", "hurt", "jackpot", "win"]) {
      expect(playSound(cue)).toBe(true);
    }
    expect(ctx.resume).toHaveBeenCalledTimes(7);
    expect(osc.start).toHaveBeenCalled();
  });
});

describe("synchronisation serveur du classement", () => {
  it("récupère et envoie les scores sur /api/scores avec repli local", async () => {
    const data = new Map();
    const storage = {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
    };
    const remoteList = [{ pseudo: "Léa", score: 420, at: 1 }];
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(remoteList) }))
    );

    const fetched = await fetchServerScores(storage);
    expect(fetched).toEqual(remoteList);
    expect(JSON.parse(storage.getItem(STORAGE_KEY))).toEqual(remoteList);

    const posted = await postServerScore(storage, { pseudo: "Léa", score: 420, at: 1 });
    expect(posted).toEqual(remoteList);

    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline"))));
    expect(await fetchServerScores(storage)).toEqual(remoteList);
    expect(await postServerScore(storage, { pseudo: "Zoe", score: 10, at: 2 })).toEqual(remoteList);
  });
});