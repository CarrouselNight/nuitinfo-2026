import React, { useState } from "react";
import { validerPseudo } from "../utils.js";

export default function NameForm({ onSubmit }) {
  const [value, setValue] = useState("");
  const [invalid, setInvalid] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const name = value.trim();
    if (validerPseudo(name)) onSubmit(name);
    else setInvalid(true);
  };

  return (
    <form className="game-name" onSubmit={submit}>
      <label htmlFor="game-pseudo">Pseudo</label>
      <input id="game-pseudo" value={value} onChange={(e) => setValue(e.target.value)} />
      <button type="submit">Entrer dans le musée</button>
      {invalid && <p role="alert">Pseudo invalide : entre 3 et 24 caractères.</p>}
    </form>
  );
}
