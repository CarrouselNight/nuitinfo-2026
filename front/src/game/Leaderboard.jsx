import React from "react";
import { formaterScore } from "../utils.js";

const SHOWN = 5;

export default function Leaderboard({ scores }) {
  if (scores.length === 0) return <p>Aucun score pour l’instant.</p>;
  return (
    <ol className="game-board">
      {scores.slice(0, SHOWN).map((entry) => (
        <li key={`${entry.pseudo}-${entry.score}-${entry.at}`}>
          {`${entry.pseudo} : ${formaterScore(entry.score)}`}
        </li>
      ))}
    </ol>
  );
}