import React, { useEffect, useRef, useState } from "react";
import { W, H, T, generateMaze, pickFreeCell } from "./maze";
import { drawMaze } from "./draw";
import { drawGuards } from "./drawGuards";
import { keyToDirection, isExit } from "./logic";
import { createGame, statusText } from "./state";
import { withGuards, pickFarCell } from "./guards";
import { move, fire } from "./play";
import { random } from "./random";

const HELP = "Flèches ou ZQSD pour bouger, espace pour flasher.";
const ENV = { pick: pickFreeCell, far: pickFarCell, rand: random };

function freshGame() {
  return withGuards(createGame(generateMaze()), pickFarCell);
}

export default function MuseumGame() {
  const canvasRef = useRef(null);
  const [game, setGame] = useState(freshGame);
  const won = isExit(game.player);

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    drawMaze(ctx, game, game.player);
    drawGuards(ctx, game.guards);
  }, [game]);

  useEffect(() => {
    if (won) return undefined;
    const onKeyDown = (e) => {
      if (e.key === " ") {
        e.preventDefault();
        setGame((g) => fire(g, ENV));
        return;
      }
      const dir = keyToDirection(e.key);
      if (!dir) return;
      e.preventDefault();
      setGame((g) => move(g, dir, ENV));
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
  }, [won]);

  const newGame = (e) => {
    e.currentTarget.blur();
    setGame(freshGame());
  };
  const info = won ? "Sortie atteinte !" : game.message || HELP;

  return (
    <div className="game-stage">
      <p>{`Score : ${game.score}`}</p>
      <p role="status">{info}</p>
      <p>{statusText(game)}</p>
      <canvas ref={canvasRef} width={W * T} height={H * T} />
      <button type="button" onClick={newGame}>Nouveau labyrinthe</button>
    </div>
  );
}
