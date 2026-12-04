import React from 'react';
import logo from "../assets/logo_musee.png";

export default function Header() {
  return (
    <header className="header">
      <img src={logo} alt="" className="logo" />
      <div>
        <p className="header-title">Musée des Innovations</p>
        <p className="header-subtitle">40 ans de réussites de l&apos;Humanité</p>
      </div>
      <p className="header-dates">2006 — 2046</p>
    </header>
  );
}
