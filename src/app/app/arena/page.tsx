"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useGame } from "@/components/GameProvider";

type Duel = {
  code: string;
  objective: string;
  status: "WAITING" | "COMPLETE" | "EXPIRED";
  participantCount: number;
  entries: { handle: string; score: number; xpAwarded: number }[];
  viewer: { isParticipant: boolean; outcome: "win" | "loss" | "tie" | null; xpAwarded: number };
};

function resultMessage(duel: Duel) {
  if (duel.status === "EXPIRED") return "Cette salle a expiré. Crée une nouvelle salle pour rejouer.";
  if (duel.status !== "COMPLETE") return "La salle est prête. Envoie son code à l’autre joueur.";
  if (duel.viewer.outcome === "win") return `Duel gagné : +${duel.viewer.xpAwarded} XP.`;
  if (duel.viewer.outcome === "tie") return `Match nul : +${duel.viewer.xpAwarded} XP chacun.`;
  if (duel.viewer.outcome === "loss") return `Duel terminé : +${duel.viewer.xpAwarded} XP pour ta participation.`;
  return "Le duel est terminé.";
}

export default function ArenaPage() {
  const { leaderboard, error: serviceError, refresh } = useGame();
  const [objective, setObjective] = useState("");
  const [prompt, setPrompt] = useState("");
  const [code, setCode] = useState("");
  const [joinPrompt, setJoinPrompt] = useState("");
  const [duel, setDuel] = useState<Duel | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const duelCode = duel?.code;
  const duelStatus = duel?.status;

  useEffect(() => {
    if (!duelCode || duelStatus !== "WAITING") return;
    let cancelled = false;
    const poll = async () => {
      try {
        const response = await fetch(`/api/duels/${duelCode}`, { cache: "no-store" });
        const data = await response.json();
        if (cancelled) return;
        if (!response.ok) {
          setNotice(typeof data.error === "string" ? data.error : "Cette salle n’est plus disponible.");
          setDuel((current) => current ? { ...current, status: "EXPIRED" } : current);
          return;
        }
        setDuel(data);
        if (data.status === "COMPLETE") {
          setNotice(resultMessage(data));
          await refresh();
        }
      } catch {
        // Keep the room open; the next poll can reconnect.
      }
    };
    const timer = window.setInterval(() => { void poll(); }, 3000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [duelCode, duelStatus, refresh]);

  async function send(url: string, body: object) {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "L’arène ne répond pas.");
      setDuel(data);
      setNotice(resultMessage(data));
      if (data.status === "COMPLETE") await refresh();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "L’arène ne répond pas.");
    } finally {
      setBusy(false);
    }
  }

  return <AppShell title="Arène des prompts" current="arena">
    <p className="arena-intro">Choisis un objectif et écris ta consigne. Ton adversaire fait pareil ; les scores et les noms ne sont révélés qu’une fois le duel terminé.</p>
    {serviceError && <p className="service-state" role="status">{serviceError}</p>}
    <div className="app-columns">
      <section className="app-panel"><h2>Créer une salle</h2><label htmlFor="duel-objective">Sur quoi allez-vous travailler ?</label><textarea className="duel-textarea" id="duel-objective" rows={3} maxLength={280} value={objective} onChange={(event) => setObjective(event.target.value)} placeholder="Ex. Résumer ce chapitre pour une classe de seconde…"/><label htmlFor="duel-prompt">Ta consigne</label><textarea className="duel-textarea" id="duel-prompt" rows={3} maxLength={1200} value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Que veux-tu demander à l’assistant ?"/><button className="game-button game-button-gold" type="button" disabled={busy || objective.trim().length < 12 || !prompt.trim()} onClick={() => send("/api/duels", { objective, prompt })}>Lancer le duel</button></section>
      <section className="app-panel"><h2>Entrer dans une salle</h2><label htmlFor="join-code">Code de la salle</label><input className="join-code" id="join-code" value={code} maxLength={5} onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} placeholder="5 caractères"/><label htmlFor="join-prompt">Ta consigne pour cet objectif</label><textarea className="duel-textarea" id="join-prompt" rows={3} maxLength={1200} value={joinPrompt} onChange={(event) => setJoinPrompt(event.target.value)} placeholder="L’autre joueur ne la verra pas."/><button className="game-button" type="button" disabled={busy || code.length !== 5 || !joinPrompt.trim()} onClick={() => send(`/api/duels/${code}`, { prompt: joinPrompt })}>Entrer</button></section>
    </div>
    {notice && <p className="app-feedback" role="status">{notice}</p>}
    {duel && <section className="app-panel duel-result">
      <h2>Salle {duel.code}</h2>
      <p>{duel.objective}</p>
      <p>{duel.status === "WAITING" ? (duel.participantCount < 2 ? "Il manque encore un joueur." : "Le duel se termine…") : duel.status === "COMPLETE" ? "Le duel est terminé." : "Cette salle a expiré."}</p>
      {duel.status === "COMPLETE" && duel.entries.length > 0 && <ol>
        {duel.entries.map((entry) => <li key={entry.handle}>{entry.handle} · {entry.score}/100 · +{entry.xpAwarded} XP</li>)}
      </ol>}
    </section>}
    <section className="app-panel"><h2>Classement</h2>{leaderboard.length ? <table className="app-table"><thead><tr><th>Rang</th><th>Joueur</th><th>XP</th><th>Série</th></tr></thead><tbody>{leaderboard.map((player, index) => <tr key={player.handle}><td>{String(index + 1).padStart(2, "0")}</td><td>{player.handle}</td><td>{player.xp}</td><td>{player.streak} j</td></tr>)}</tbody></table> : <p>Le classement apparaîtra quand des joueurs auront terminé leurs premières leçons.</p>}</section>
  </AppShell>;
}
