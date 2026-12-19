"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useGame } from "@/components/GameProvider";

function HandleForm({ initial }: { initial: string }) {
  const { refresh } = useGame();
  const [value, setValue] = useState(initial);
  const [current, setCurrent] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    if (value.trim() === current) {
      setMessage({ tone: "ok", text: "Ton pseudo est déjà à jour." });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: value }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Modification impossible.");
      const saved = data.player?.handle ?? value.trim();
      setCurrent(saved);
      setValue(saved);
      await refresh();
      setMessage({ tone: "ok", text: "Pseudo enregistré." });
    } catch (reason) {
      setMessage({ tone: "error", text: reason instanceof Error ? reason.message : "Modification impossible." });
    } finally {
      setSaving(false);
    }
  }

  return <form className="handle-form" onSubmit={submit}>
    <label htmlFor="handle">Nom d’utilisateur</label>
    <div className="handle-row">
      <input id="handle" name="handle" value={value} onChange={(event) => setValue(event.target.value)} minLength={3} maxLength={24} required autoComplete="nickname" aria-describedby="handle-help" />
      <button className="game-button game-button-gold" type="submit" disabled={saving}>{saving ? "Enregistrement…" : "Changer de pseudo"}</button>
    </div>
    <p id="handle-help" className="handle-help">3 à 24 caractères. Ton pseudo apparaît dans le classement.</p>
    {message ? <p className={`handle-message handle-message-${message.tone}`} role="status">{message.text}</p> : null}
  </form>;
}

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
        <HandleForm key={player.id} initial={player.handle} />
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
