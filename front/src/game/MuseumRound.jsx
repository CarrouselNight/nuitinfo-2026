import React, { useEffect, useRef, useState } from "react";
import { W, H, T, generateMaze, pickFreeCell } from "./maze";
import { drawMaze } from "./draw";
import { drawGuards } from "./drawGuards";
import { keyToDirection, isExit } from "./logic";
import { createGame, statusText } from "./state";
import { withGuards, pickFarCell, MSG } from "./guards";
import { move, fire } from "./play";
import { random } from "./random";
import { withClock, tickClock, remaining, isOver, finalScore } from "./clock";
import {
  defaultStorage,
  loadScores,
  saveScore,
  fetchServerScores,
  postServerScore,
} from "./storage";
import { isMuted, setMuted, playSound } from "./sound";
import { formaterDuree, calculerRang } from "../utils.js";
import Leaderboard from "./Leaderboard";

const HELP = "Flèches ou ZQSD pour bouger, espace pour flasher.";
const ENV = { pick: pickFreeCell, far: pickFarCell, rand: random };

function freshGame() {
  return withClock(withGuards(createGame(generateMaze()), pickFarCell));
}

function endMessage(game) {
  return isExit(game.player) ? "Sortie atteinte !" : "Fermeture du musée !";
}

function playMoveCue(prev, next) {
  if (next.steps <= prev.steps) return;
  if (isExit(next.player)) playSound("win");
  else if (next.message.includes("+300")) playSound("jackpot");
  else if (next.score < prev.score) playSound("hurt");
  else if (next.message) playSound("door");
}

function playFireCue(prev, next) {
  playSound("laser");
  if (next.score < prev.score) playSound("hurt");
  else if (next.message === MSG.guardHit || next.message === MSG.wallBroken) playSound("guard");
  else if (next.message === MSG.solidWall) playSound("wall");
}

export default function MuseumRound({ pseudo, storage = defaultStorage() }) {
  const canvasRef = useRef(null);
  const [game, setGame] = useState(freshGame);
  const [board, setBoard] = useState(() => loadScores(storage));
  const [muted, updateMuted] = useState(isMuted);
  const over = isOver(game);
  const score = finalScore(game);

  useEffect(() => {
    let active = true;
    fetchServerScores(storage).then((scores) => {
      if (active && scores.length > 0) setBoard(scores);
    });
    return () => {
      active = false;
    };
  }, [storage]);

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    drawMaze(ctx, game, game.player);
    drawGuards(ctx, game.guards);
  }, [game]);

  useEffect(() => {
    if (over) return undefined;
    const recordEnd = (next) => {
      const entry = { pseudo, score: finalScore(next), at: Date.now() };
      setBoard(saveScore(storage, entry));
      postServerScore(storage, entry).then((remote) => {
        if (remote.length > 0) setBoard(remote);
      });
    };
    const applyNext = (updater, onCue) => {
      setGame((g) => {
        const next = updater(g);
        onCue(g, next);
        if (isOver(next)) recordEnd(next);
        return next;
      });
    };
    const onKeyDown = (e) => {
      if (e.key === " ") {
        e.preventDefault();
        applyNext((g) => fire(g, ENV), playFireCue);
        return;
      }
      const dir = keyToDirection(e.key);
      if (!dir) return;
      e.preventDefault();
      applyNext((g) => move(g, dir, ENV), playMoveCue);
    };
    const onKeyUp = (e) => {
      if (e.key === " ") e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [over, pseudo, storage]);

  useEffect(() => {
    if (over) return undefined;
    const id = setInterval(() => {
      setGame((g) => {
        const next = tickClock(g);
        if (isOver(next)) {
          const entry = { pseudo, score: finalScore(next), at: Date.now() };
          setBoard(saveScore(storage, entry));
          postServerScore(storage, entry).then((remote) => {
            if (remote.length > 0) setBoard(remote);
          });
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [over, pseudo, storage]);

  const newGame = (e) => {
    e.currentTarget.blur();
    setGame(freshGame());
  };

  const toggleMute = () => {
    updateMuted(setMuted(!muted));
  };

  return (
    <div className="game-stage">
      <p>{`Visiteur : ${pseudo}`}</p>
      <p>{`Score : ${score}`}</p>
      <p>{`Temps : ${formaterDuree(remaining(game))}`}</p>
      <p role="status">{over ? endMessage(game) : game.message || HELP}</p>
      <p>{statusText(game)}</p>
      <canvas ref={canvasRef} width={W * T} height={H * T} />
      {over && (
        <section>
          <p>{`Rang : ${calculerRang(score)}`}</p>
          <Leaderboard scores={board} />
        </section>
      )}
      <button type="button" onClick={newGame}>Nouveau labyrinthe</button>
      <button type="button" onClick={toggleMute}>
        {muted ? "Son : Coupé" : "Son : Activé"}
      </button>
    </div>
  );
}