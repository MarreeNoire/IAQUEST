"use client";

import { useEffect } from "react";
import "./globals.css";
import "./refoundation.css";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("Application error", error);
  }, [error]);

  return (
    <html lang="fr">
      <body>
        <main className="game-world">
          <div className="app-content" id="contenu">
            <header className="game-page-heading">
              <div>
                <p className="game-kicker">PromptQuest · IAMODE</p>
                <h1>Le royaume est momentanément fermé</h1>
              </div>
            </header>
            <section className="app-panel error-state" role="alert">
              <h2>Une erreur inattendue a interrompu le chargement.</h2>
              <p>Rien n’est perdu : ta progression reste enregistrée côté serveur.</p>
              <div className="error-actions">
                <button type="button" className="game-button game-button-gold" onClick={() => retry()}>Réessayer</button>
                <a className="game-button" href="/app/map">Retour à la carte</a>
              </div>
            </section>
          </div>
        </main>
      </body>
    </html>
  );
}
