import React, { useEffect, useRef, useState } from "react";
import { W, H, T, generateMaze, pickFreeCell } from "./maze";
import { drawMaze } from "./draw";
import { drawGuards } from "./drawGuards";
import { keyToDirection, isExit } from "./logic";
import { createGame, statusText } from "./state";
import { withGuards, pickFarCell } from "./guards";
import { move, fire } from "./play";
import { random } from "./random";
import { withClock, tickClock, remaining, isOver, finalScore } from "./clock";
import { defaultStorage, loadScores, saveScore } from "./storage";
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

export default function MuseumRound({ pseudo, storage = defaultStorage() }) {
  const canvasRef = useRef(null);
  const [game, setGame] = useState(freshGame);
  const [board, setBoard] = useState(() => loadScores(storage));
  const over = isOver(game);
  const score = finalScore(game);

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    drawMaze(ctx, game, game.player);
    drawGuards(ctx, game.guards);
  }, [game]);

  useEffect(() => {
    if (over) return undefined;
    const applyNext = (updater) => {
      setGame((g) => {
        const next = updater(g);
        if (isOver(next)) {
          setBoard(saveScore(storage, { pseudo, score: finalScore(next), at: Date.now() }));
        }
        return next;
      });
    };
    const onKeyDown = (e) => {
      if (e.key === " ") {
        e.preventDefault();
        applyNext((g) => fire(g, ENV));
        return;
      }
      const dir = keyToDirection(e.key);
      if (!dir) return;
      e.preventDefault();
      applyNext((g) => move(g, dir, ENV));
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
          setBoard(saveScore(storage, { pseudo, score: finalScore(next), at: Date.now() }));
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
    </div>
  );
}