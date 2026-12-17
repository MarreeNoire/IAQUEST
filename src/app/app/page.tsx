"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { GameHUD } from "@/components/GameHUD";
import { GameNavigation } from "@/components/GameNavigation";
import { RealmScene3D } from "@/components/RealmScene3D";
import { useGame, type MapTerritory } from "@/components/GameProvider";

function completedCount(territory: MapTerritory) {
  return territory.levels.filter((level) => level.completed).length;
}

function nextOpenLesson(territory: MapTerritory) {
  return territory.levels.find((level) => level.unlocked && !level.completed);
}

function territoryStatus(territory: MapTerritory) {
  if (!territory.levels.some((level) => level.unlocked)) return "Verrouillé";
  if (completedCount(territory) >= territory.lessonCount) return "Terminé";
  return completedCount(territory) > 0 ? "En cours" : "À commencer";
}

function campaignHref(territory: MapTerritory) {
  return `/app/map?parcours=${encodeURIComponent(territory.slug)}`;
}

export default function Home() {
  const { territories, player, error } = useGame();
  const [selected, setSelected] = useState(0);
  const territory = territories[selected];
  const nextLevel = useMemo(() => territory?.levels.find((level) => level.unlocked && !level.completed), [territory]);
  const progress = territories.length > 1 ? selected / (territories.length - 1) : 0;
  const nextTerritory = useMemo(
    () => territories.find((item) => item.levels.some((level) => level.id === player?.nextLevel?.id)),
    [territories, player],
  );
  const lessonsDone = territories.reduce((total, item) => total + completedCount(item), 0);
  const lessonsTotal = territories.reduce((total, item) => total + item.lessonCount, 0);

  return <main className="game-world game-home">
    <a className="skip-link" href="#contenu">Aller au contenu</a>
    <GameHUD/>
    <div className="game-content" id="contenu" tabIndex={-1}>
      <header className="game-page-heading"><div><p className="game-kicker">Ton espace de jeu</p><h1>Le royaume</h1><p>{player ? `Bonjour ${player.handle}. Où veux-tu reprendre ?` : "Choisis ton parcours et reprends ta progression."}</p></div><Link href="/app/map" className="text-action">Voir la carte <span aria-hidden="true">→</span></Link></header>

      {error ? <p className="service-state" role="status">{error}</p> : null}

      <section className="realm-stats" aria-label="Ta progression">
        <div className="realm-stat"><small>Expérience</small><strong>{player?.xp ?? 0}</strong><span>XP gagnés</span></div>
        <div className="realm-stat"><small>Série</small><strong>{player?.streak ?? 0}</strong><span>{player?.streak === 1 ? "jour d’affilée" : "jours d’affilée"}</span></div>
        <div className="realm-stat"><small>Leçons</small><strong>{lessonsDone}<i aria-hidden="true">/{lessonsTotal || "—"}</i></strong><span>terminées</span></div>
        <div className="realm-stat"><small>Badges</small><strong>{player?.badges.length ?? 0}</strong><span>obtenus</span></div>
      </section>

      <div className="realm-dashboard">
        <section className="realm-map-panel" aria-labelledby="realm-map-title">
          <div className="panel-heading"><div><p className="panel-overline">La carte</p><h2 id="realm-map-title">{territory?.title ?? "Vue d’ensemble"}</h2></div><span className="map-coordinate">{territories.length} parcours</span></div>
          <div className="realm-map-stage"><RealmScene3D progress={progress} selectedRegion={selected} regions={territories.map((item) => ({ title: item.title, unlocked: item.levels.some((level) => level.unlocked) }))} onSelectRegion={setSelected}/><span className="map-region-callout">{territory?.title ?? "Chargement de la carte…"}</span></div>
          <div className="realm-region-rail" aria-label="Choisir un territoire">{territories.map((item, index) => <button key={item.id} type="button" onClick={() => setSelected(index)} className={selected === index ? "region-tab region-tab-active" : "region-tab"} aria-pressed={selected === index} aria-label={`${item.title}${item.levels.some((level) => level.unlocked) ? "" : ", verrouillé"}`}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item.title}</strong><small>{completedCount(item)}/{item.lessonCount}</small></button>)}</div>
        </section>

        <aside className="quest-panel" aria-labelledby="quest-title">
          <div className="panel-heading"><div><p className="panel-overline">Ta prochaine étape</p><h2 id="quest-title">Reprendre</h2></div><span className="quest-seal" aria-hidden="true">✦</span></div>
          {nextLevel ? <article className="next-quest"><p className="quest-location">{territory?.title}</p><h3>{nextLevel.title}</h3><p>Lis la leçon, fais l’exercice et regarde le corrigé pour comparer ta réponse.</p><div className="quest-meta"><span>Étape {nextLevel.order} sur {territory?.lessonCount ?? nextLevel.courseLessonCount}</span><span>IAMODE</span></div><Link className="game-button game-button-gold quest-cta" href={territory ? campaignHref(territory) : "/app/map"}>Ouvrir sur la carte<span aria-hidden="true">→</span></Link></article> : territory ? <div className="next-quest"><p className="quest-location">{territory.title}</p><p>{completedCount(territory) >= territory.lessonCount ? "Toutes les étapes de ce parcours sont terminées." : "Choisis un autre parcours pour continuer ta progression."}</p><Link className="game-button game-button-gold quest-cta" href={campaignHref(territory)}>Ouvrir sur la carte<span aria-hidden="true">→</span></Link></div> : <p className="service-state">La carte n’est pas disponible pour le moment. Réessaie dans un instant.</p>}
          <div className="quest-panel-footer"><span>Ta progression</span><strong>{player?.completedLevels ?? lessonsDone} leçons terminées</strong></div>
        </aside>
      </div>

      {territories.length > 0 && <section className="parcours-section" aria-labelledby="parcours-title">
        <div className="parcours-heading"><h2 id="parcours-title">Les parcours</h2><p>Chaque parcours ouvre un territoire de la campagne.</p></div>
        <div className="parcours-grid">
          {territories.map((item, index) => {
            const done = completedCount(item);
            const locked = !item.levels.some((level) => level.unlocked);
            const isNext = nextTerritory?.id === item.id;
            const percent = item.lessonCount > 0 ? Math.round((done / item.lessonCount) * 100) : 0;
            return <Link key={item.id} href={campaignHref(item)} className={`parcours-card${locked ? " parcours-card-locked" : ""}`}>
              <div className="parcours-card-top"><span className="parcours-card-number">{String(index + 1).padStart(2, "0")}</span><span className={`parcours-card-status${isNext ? " is-next" : ""}`}>{isNext ? "À reprendre" : territoryStatus(item)}</span></div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="parcours-meter" aria-hidden="true"><span style={{ width: `${percent}%` }}/></div>
              <div className="parcours-card-foot"><span>{done}/{item.lessonCount} leçons · {percent}%</span><span className="parcours-card-link">Voir la campagne →</span></div>
            </Link>;
          })}
        </div>
      </section>}
    </div>
    <GameNavigation current="castle"/>
  </main>;
}
