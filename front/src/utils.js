export function formaterScore(points) {
  if (typeof points !== 'number' || Number.isNaN(points)) return '0 pt';
  if (points < 0) return '0 pt';
  if (points === 1) return '1 pt';
  return `${points} pts`;
}

export function calculerPourcentage(valeur, total) {
  if (total <= 0 || valeur < 0) return 0;
  const brut = (valeur / total) * 100;
  if (brut > 100) return 100;
  return Math.round(brut);
}

export function validerPseudo(pseudo) {
  if (typeof pseudo !== 'string') return false;
  const propre = pseudo.trim();
  if (propre.length < 3) return false;
  if (propre.length > 20) return false;
  return true;
}

export function trierClassement(joueurs) {
  if (!Array.isArray(joueurs)) return [];
  return [...joueurs].sort((a, b) => b.score - a.score);
}

export function calculerRang(score) {
  if (score >= 1000) return 'Or';
  if (score >= 500) return 'Argent';
  if (score >= 100) return 'Bronze';
  return 'Débutant';
}

export function formaterDuree(secondes) {
  if (typeof secondes !== 'number' || secondes < 0) return '00:00';
  const mins = Math.floor(secondes / 60);
  const secs = secondes % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}