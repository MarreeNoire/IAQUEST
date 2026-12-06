import Link from "next/link";

export default function NotFound() {
  return (
    <main className="game-world">
      <div className="app-content" id="contenu">
        <header className="game-page-heading">
          <div>
            <p className="game-kicker">PromptQuest · IAMODE</p>
            <h1>Cette piste n’existe pas</h1>
          </div>
        </header>
        <section className="app-panel error-state">
          <h2>Le chemin demandé ne mène à aucune leçon.</h2>
          <p>La carte reste le meilleur point de départ : choisis un parcours, puis une dalle.</p>
          <div className="error-actions">
            <Link className="game-button game-button-gold" href="/app/map">Ouvrir la carte</Link>
            <Link className="game-button" href="/">Revenir à l’accueil</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
