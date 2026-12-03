export const API = import.meta.env?.VITE_API_URL || 'http://localhost:8000';

/** Durée inconnue : on renvoie simplement la promesse, coffee.wrap() s'occupe du reste. */
export function getSalles() {
  return fetch(`${API}/api/salles`).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });
}

/**
 * Progression poussée par le serveur (Server-Sent Events).
 * onProgress(n, etape) est appelé à chaque message ; la promesse se résout à l'événement "done".
 */
export function construireMusee(onProgress) {
  return new Promise((resolve, reject) => {
    const source = new EventSource(`${API}/api/construction/events`);
    source.onmessage = (e) => {
      const { progress, etape } = JSON.parse(e.data);
      onProgress(progress, etape);
    };
    source.addEventListener('done', () => {
      source.close();
      resolve();
    });
    source.onerror = () => {
      source.close();
      reject(new Error('Connexion SSE interrompue'));
    };
  });
}