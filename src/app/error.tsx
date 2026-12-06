"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("Route error", error);
  }, [error]);

  return (
    <main className="game-world">
      <div className="app-content" id="contenu">
        <header className="game-page-heading">
          <div>
            <p className="game-kicker">PromptQuest · IAMODE</p>
            <h1>Une tuile s’est détachée</h1>
          </div>
        </header>
        <section className="app-panel error-state" role="alert">
          <h2>Le royaume n’a pas pu afficher cette page.</h2>
          <p>Ta progression est conservée. Réessaie, ou reviens à la carte pour reprendre là où tu t’étais arrêté.</p>
          <div className="error-actions">
            <button type="button" className="game-button game-button-gold" onClick={() => retry()}>Réessayer</button>
            <Link className="game-button" href="/app/map">Retour à la carte</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
