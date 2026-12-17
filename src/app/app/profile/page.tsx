"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { useGame } from "@/components/GameProvider";

export default function ProfilePage() {
  const { player, error } = useGame();

  return <AppShell title="Ton profil" current="shield">
    {error ? <p className="service-state" role="status">{error}</p> : !player ? <p className="service-state" role="status">Chargement de ta progression…</p> : <>
      <div className="app-profile-stats">
        <div><strong>{player.xp}</strong><span>XP gagnés</span></div>
        <div><strong>{player.completedLevels}</strong><span>Leçons suivies</span></div>
        <div><strong>{player.streak} j</strong><span>Série en cours</span></div>
        <div><strong>{player.badges.length}</strong><span>Badges obtenus</span></div>
      </div>

      <section>
        <h2>Badges obtenus</h2>
        {player.badges.length
          ? <div className="app-badges">{player.badges.map((badge) => <article className="app-badge" key={badge.slug}><div className="badge-square" aria-hidden="true"/><h3>{badge.name}</h3><p>{badge.description}</p></article>)}</div>
          : <p>Ton premier badge t’attend après ta première leçon.</p>}
      </section>

      <section className="app-panel account-panel">
        <h2>Ton compte</h2>
        <p className="account-summary">Connecté avec <strong>{player.email}</strong>. Ta progression est enregistrée sur ce compte : tu peux le retrouver depuis n’importe quel navigateur.</p>
        <div className="account-actions">
          <Link className="game-button game-button-gold" href="/app/map">Reprendre la carte</Link>
          <Link className="game-button" href="/deconnexion">Se déconnecter</Link>
        </div>
      </section>

      <p className="profile-privacy">Ton profil utilise un pseudonyme public. L’adresse e-mail sert uniquement à retrouver ta progression : elle n’apparaît jamais dans le classement.</p>
    </>}
  </AppShell>;
}
