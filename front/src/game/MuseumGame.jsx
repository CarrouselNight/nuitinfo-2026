import React, { useState } from "react";
import NameForm from "./NameForm";
import MuseumRound from "./MuseumRound";
import "./game.css";

export default function MuseumGame() {
  const [pseudo, setPseudo] = useState("");
  if (!pseudo) return <NameForm onSubmit={setPseudo} />;
  return <MuseumRound pseudo={pseudo} />;
}