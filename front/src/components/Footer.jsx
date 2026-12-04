import React from 'react';

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        <h2>Le musée</h2>
        <p>Quarante ans de réussites, réelles et imaginées.</p>
      </div>
      <div>
        <h2>Collections</h2>
        <p>Vie quotidienne · Climat · Santé · Espace · Insolites</p>
      </div>
      <div>
        <h2>Version terminal</h2>
        <code>curl -sL nuitinfo.azterny.com</code>
      </div>
      <p className="footer-bas">Musée des Innovations · Nuit de l&apos;Info 2026</p>
    </footer>
  );
}
