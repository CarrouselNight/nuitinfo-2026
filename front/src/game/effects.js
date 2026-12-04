export function addScore(game, delta) {
  const actual = game.ip > 0 ? -delta : delta;
  return { ...game, score: game.score + actual };
}

export const EFFECTS = [
  {
    label: "Découverte majeure ! +50",
    apply: (game) => addScore(game, 50),
  },
  {
    label: "Alarme déclenchée ! −30",
    apply: (game) => addScore(game, -30),
  },
  {
    label: "Désorientation ! Commandes inversées",
    apply: (game) => ({ ...game, inv: 8 }),
  },
  {
    label: "Paradoxe temporel ! Points inversés",
    apply: (game) => ({ ...game, ip: 8 }),
  },
  {
    label: "Passage secret ! Téléportation",
    apply: (game, pick) => {
      const [x, y] = pick(game.grid);
      return { ...game, player: { ...game.player, x, y } };
    },
  },
  {
    label: "Raccourci trouvé ! +5 s",
    apply: (game) => ({ ...game, timeLost: Math.max(0, game.timeLost - 5) }),
  },
];