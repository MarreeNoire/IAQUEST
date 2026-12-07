"use client";

import { FormEvent, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useGame } from "@/components/GameProvider";

type Notice = { tone: "success" | "error"; message: string } | null;
type Action = "claim" | "login" | "logout" | null;

export default function ProfilePage() {
  const { player, error, refresh } = useGame();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<Action>(null);

  async function send(url: string, body: object | null, action: Exclude<Action, null>, success: string) {
    setBusy(action);
    setNotice(null);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: body ? { "content-type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Le serveur n’a pas répondu.");
      setNotice({ tone: "success", message: success });
      setEmail("");
      setPassword("");
      setLoginEmail("");
      setLoginPassword("");
      await refresh();
    } catch (reason) {
      setNotice({ tone: "error", message: reason instanceof Error ? reason.message : "Le serveur n’a pas répondu." });
    } finally {
      setBusy(null);
    }
  }

  function claim(event: FormEvent) {
    event.preventDefault();
    void send("/api/account", { email, password }, "claim", "Profil sécurisé. Garde cette adresse et ce mot de passe pour le retrouver sur un autre navigateur.");
  }

  function login(event: FormEvent) {
    event.preventDefault();
    void send("/api/account/session", { email: loginEmail, password: loginPassword }, "login", "Compte retrouvé. Ta progression est de retour.");
  }

  function logout() {
    void send("/api/account/logout", null, "logout", "Déconnecté. Un nouveau profil invité a été créé.");
  }

  return <AppShell title="Ton profil" current="shield">
    {error ? <p className="service-state" role="status">{error}</p> : !player ? <p className="service-state" role="status">Chargement de ta progression…</p> : <>
      <div className="app-profile-stats"><div><strong>{player.xp}</strong><span>XP gagnés</span></div><div><strong>{player.completedLevels}</strong><span>Leçons suivies</span></div><div><strong>{player.streak} j</strong><span>Série en cours</span></div><div><strong>{player.badges.length}</strong><span>Badges obtenus</span></div></div>
      <section><h2>Badges obtenus</h2>{player.badges.length ? <div className="app-badges">{player.badges.map((badge) => <article className="app-badge" key={badge.slug}><div className="badge-square" aria-hidden="true"/><h3>{badge.name}</h3><p>{badge.description}</p></article>)}</div> : <p>Ton premier badge t’attend après ta première leçon.</p>}</section>

      <section className="app-panel account-panel">
        <h2>{player.email ? "Compte sécurisé" : "Sécuriser ta progression"}</h2>
        {player.email ? <>
          <p className="account-summary">Connecté avec <strong>{player.email}</strong>. Ta progression suit ce compte : tu peux le retrouver depuis n’importe quel navigateur.</p>
          <button className="game-button" type="button" disabled={busy !== null} onClick={logout}>{busy === "logout" ? "Déconnexion…" : "Se déconnecter"}</button>
        </> : <>
          <p className="account-summary">Ton profil est invité : il vit dans ce navigateur. Ajoute une adresse et un mot de passe pour le retrouver ailleurs, sans rien perdre.</p>
          <form onSubmit={claim}>
            <label htmlFor="claim-email">Adresse e-mail</label>
            <input id="claim-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="prenom@exemple.fr"/>
            <label htmlFor="claim-password">Mot de passe</label>
            <input id="claim-password" type="password" autoComplete="new-password" required minLength={10} maxLength={200} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="10 caractères minimum"/>
            <button className="game-button game-button-gold" type="submit" disabled={busy !== null}>{busy === "claim" ? "Sécurisation…" : "Sécuriser ce profil"}</button>
          </form>
        </>}
        {notice && <p className={notice.tone === "error" ? "app-feedback" : "app-feedback app-feedback-success"} role={notice.tone === "error" ? "alert" : "status"}>{notice.message}</p>}
      </section>

      {!player.email && <section className="app-panel account-panel">
        <h2>J’ai déjà un compte</h2>
        <p className="account-summary">Reconnecte-toi pour reprendre la progression enregistrée sur ton adresse. Le profil invité actuel reste conservé dans ce navigateur.</p>
        <form onSubmit={login}>
          <label htmlFor="login-email">Adresse e-mail</label>
          <input id="login-email" type="email" autoComplete="email" required maxLength={254} value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} placeholder="prenom@exemple.fr"/>
          <label htmlFor="login-password">Mot de passe</label>
          <input id="login-password" type="password" autoComplete="current-password" required maxLength={200} value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)}/>
          <button className="game-button" type="submit" disabled={busy !== null}>{busy === "login" ? "Connexion…" : "Se connecter"}</button>
        </form>
      </section>}

      <p className="profile-privacy">Ton profil utilise un pseudonyme public. L’adresse e-mail sert uniquement à retrouver ta progression : elle n’apparaît jamais dans le classement.</p>
    </>}
  </AppShell>;
}
