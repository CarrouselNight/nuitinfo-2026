import { useEffect, useRef, useState } from "react";
import "./game.css";

export default function GameLauncher() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button type="button" className="game-launch" onClick={() => setOpen(true)}>
        Lancer le jeu
      </button>

      <dialog ref={dialogRef} className="game-modal" onClose={() => setOpen(false)}>
        <button type="button" onClick={() => setOpen(false)}>Fermer</button>
        {open && <p>Le musée arrive ici à l’étape 2.</p>}
      </dialog>
    </>
  );
}