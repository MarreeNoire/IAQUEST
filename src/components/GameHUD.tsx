"use client";

import Link from "next/link";
import { site } from "@/config/site";
import { useGame } from "@/components/GameProvider";

export function GameHUD() {
  const { player, error } = useGame();
  return <header className="game-hud">
    <Link href="/" className="game-brand" aria-label={`${site.name}, accueil`}><span className="brand-mark" aria-hidden="true">P</span><span>{site.name}</span></Link>
    <span className={`save-state${error ? " save-error" : ""}`} role="status"><i aria-hidden="true"/>{error ? "Progression non enregistrée" : player ? "Progression sauvegardée" : "Connexion au compte…"}</span>
    <div className="resource-strip" aria-label="Progression"><div className="resource"><span className="resource-name">Expérience</span><strong>{player ? `${player.xp} XP` : "—"}</strong></div><div className="resource"><span className="resource-name">Série</span><strong>{player ? `${player.streak} j` : "—"}</strong></div><div className="resource"><span className="resource-name">Leçons</span><strong>{player ? player.completedLevels : "—"}</strong></div></div>
    <Link href="/app/profile" className="player-tile"><span className="player-shield">{player?.handle.slice(0, 1) ?? "·"}</span><span className="player-tile-copy"><strong>{player?.handle ?? "Mon compte"}</strong><small>{player ? `${player.completedLevels} leçons` : "Profil joueur"}</small></span></Link>
    <Link href="/deconnexion" className="hud-auth-link">Déconnexion</Link>
  </header>;
}
