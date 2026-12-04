export function random() {
  return Math.random();
}

export function randomInt(max) {
  return max > 0 ? Math.floor(Math.random() * max) : 0;
}