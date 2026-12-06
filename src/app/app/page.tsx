"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { GameHUD } from "@/components/GameHUD";
import { GameNavigation } from "@/components/GameNavigation";
import { RealmScene3D } from "@/components/RealmScene3D";
import { useGame } from "@/components/GameProvider";

export default function Home() {
  const { territories, player, error } = useGame();
  const [selected, setSelected] = useState(0);
  const territory = territories[selected];
  const nextLevel = useMemo(() => territory?.levels.find((level) => level.unlocked && !level.completed), [territory]);
  const progress = territories.length > 1 ? selected / (territories.length - 1) : 0;

  return <main className="game-world game-home">
    <a className="skip-link" href="#contenu">Aller au contenu</a>
    <GameHUD/>
    <div className="game-content" id="contenu" tabIndex={-1}>
      <header className="game-page-heading"><div><p className="game-kicker">Ton espace de jeu</p><h1>Le royaume</h1><p>{player ? `Bonjour ${player.handle}. Où veux-tu reprendre ?` : "Choisis un parcours ou reprends ta dernière leçon."}</p></div><Link href="/app/map" className="text-action">Voir la carte <span aria-hidden="true">→</span></Link></header>

      <div className="realm-dashboard">
        <section className="realm-map-panel" aria-labelledby="realm-map-title">
          <div className="panel-heading"><div><p className="panel-overline">La carte</p><h2 id="realm-map-title">{territory?.title ?? "Vue d’ensemble"}</h2></div><span className="map-coordinate">{territories.length} parcours</span></div>
          <div className="realm-map-stage"><RealmScene3D progress={progress} selectedRegion={selected} regions={territories.map((item) => ({ title: item.title, unlocked: item.levels.some((level) => level.unlocked) }))} onSelectRegion={setSelected}/><span className="map-region-callout">{territory?.title ?? "Chargement de la carte…"}</span></div>
          <div className="realm-region-rail" aria-label="Choisir un territoire">{territories.map((item, index) => <button key={item.id} type="button" onClick={() => setSelected(index)} className={selected === index ? "region-tab region-tab-active" : "region-tab"} aria-pressed={selected === index} aria-label={`${item.title}${item.levels.some((level) => level.unlocked) ? "" : ", verrouillé"}`}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item.title}</strong><small>{item.levels.filter((level) => level.completed).length}/{item.levels.length}</small></button>)}</div>
        </section>

        <aside className="quest-panel" aria-labelledby="quest-title">
          <div className="panel-heading"><div><p className="panel-overline">Ta prochaine étape</p><h2 id="quest-title">Reprendre</h2></div><span className="quest-seal" aria-hidden="true">✦</span></div>
          {error ? <p className="service-state" role="status">{error}</p> : nextLevel ? <article className="next-quest"><p className="quest-location">{territory?.title}</p><h3>{nextLevel.title}</h3><p>Lis la leçon, fais l’exercice et regarde le corrigé pour comparer ta réponse.</p><div className="quest-meta"><span>{nextLevel.completed ? "Leçon terminée" : `Étape ${nextLevel.order} sur ${nextLevel.courseLessonCount}`}</span><span>IAMODE</span></div><Link className="game-button game-button-gold quest-cta" href={`/app/level/${nextLevel.id}`}>Continuer<span aria-hidden="true">→</span></Link></article> : territory ? <div className="service-state"><p>{territory.levels.some((level) => level.completed) ? "Tu as terminé toutes les étapes ouvertes de ce parcours." : "Choisis un autre parcours sur la carte."}</p><Link className="text-action" href="/app/map">Voir les parcours <span aria-hidden="true">→</span></Link></div> : <p className="service-state">La carte n’est pas disponible pour le moment. Réessaie dans un instant.</p>}
          <div className="quest-panel-footer"><span>Ta progression</span><strong>{player?.completedLevels ?? 0} leçons terminées</strong></div>
        </aside>
      </div>

      <section className="kingdom-note" aria-label="Objectif du parcours"><p>Termine un exercice pour débloquer la prochaine étape.</p><Link href="/app/profile" className="text-action">Voir mon profil <span aria-hidden="true">→</span></Link></section>
    </div>
    <GameNavigation current="castle"/>
  </main>;
}
