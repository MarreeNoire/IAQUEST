"use client";

import Link from "next/link";
import { site } from "@/config/site";
import { useGame } from "@/components/GameProvider";

export function GameHUD() {
  const { player, error } = useGame();
  const handle = player?.handle ?? "Mon compte";
  const initial = player?.handle.slice(0, 1).toUpperCase() ?? "·";
  const statusLong = error ? "Progression non enregistrée" : player ? "Progression sauvegardée" : "Connexion au compte…";
  const statusShort = error ? "Non enregistrée" : player ? "Sauvegardé" : "Connexion…";
  return <header className="game-hud">
    <Link href="/" className="game-brand" aria-label={`${site.name}, accueil`}><span className="brand-mark" aria-hidden="true">P</span><span>{site.name}</span></Link>

    <div className="hud-stats" aria-label="Progression">
      <div className="hud-stat"><span>Expérience</span><strong>{player ? `${player.xp} XP` : "—"}</strong></div>
      <div className="hud-stat"><span>Série</span><strong>{player ? `${player.streak} j` : "—"}</strong></div>
      <div className="hud-stat"><span>Leçons</span><strong>{player ? player.completedLevels : "—"}</strong></div>
    </div>

    <div className="hud-account">
      <Link href="/app/profile" className="player-tile" aria-label={`${handle}, voir le profil`}>
        <span className="player-shield" aria-hidden="true">{initial}</span>
        <span className="player-tile-copy"><strong>{handle}</strong><small>{player?.email ?? "Profil joueur"}</small></span>
      </Link>
      <span className={`save-state${error ? " save-error" : ""}`} role="status" title={statusLong}>
        <i aria-hidden="true"/><span className="save-state-long">{statusLong}</span><span className="save-state-short">{statusShort}</span>
      </span>
      <Link href="/deconnexion" className="hud-auth-link">Déconnexion</Link>
    </div>
  </header>;
}
