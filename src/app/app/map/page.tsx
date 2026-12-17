"use client";

import Link from "next/link";
import { useSyncExternalStore, useState } from "react";
import { GameHUD } from "@/components/GameHUD";
import { GameNavigation } from "@/components/GameNavigation";
import { MapLessonList } from "@/components/MapLessonList";
import { WorldMap3D } from "@/components/WorldMap3D";
import { useGame } from "@/components/GameProvider";

function subscribeToLocation() {
  return () => {};
}

function parcoursSlugFromUrl() {
  return new URLSearchParams(window.location.search).get("parcours");
}

function noSlug() {
  return null;
}

export default function MapPage() {
  const { territories, error, player } = useGame();
  // La citadelle peut ouvrir la campagne directement sur un parcours (?parcours=slug).
  const requestedSlug = useSyncExternalStore(subscribeToLocation, parcoursSlugFromUrl, noSlug);
  const [chosenCourse, setChosenCourse] = useState<number | null>(null);
  const requestedIndex = requestedSlug ? territories.findIndex((item) => item.slug === requestedSlug) : -1;
  const course = chosenCourse ?? (requestedIndex >= 0 ? requestedIndex : 0);
  const [picked, setPicked] = useState<{ course: number; index: number } | null>(null);
  const [view, setView] = useState<"map" | "list">("map");
  const [fallback, setFallback] = useState(false);

  const territory = territories[course];
  const levels = territory?.levels ?? [];

  // Par défaut, la carte se pose sur la prochaine leçon à jouer du parcours.
  const nextIndex = levels.findIndex((item) => item.id === player?.nextLevel?.id);
  const firstOpen = levels.findIndex((item) => item.unlocked);
  const defaultIndex = nextIndex >= 0 ? nextIndex : Math.max(0, firstOpen);
  const selected = picked && picked.course === course ? picked.index : defaultIndex;
  const select = (index: number) => setPicked({ course, index });

  const level = levels[selected];
  const done = levels.filter((item) => item.completed).length;
  const showMap = view === "map" && !fallback;

  return (
    <main className="game-world game-map">
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <GameHUD />
      <div className={`map-screen${showMap ? "" : " map-screen-list"}`} id="contenu" tabIndex={-1}>
        {error ? (
          <p className="service-state map-status" role="status">
            {error}
          </p>
        ) : !territories.length || !territory ? (
          <p className="service-state map-status" role="status">
            La carte se prépare…
          </p>
        ) : (
          <>
            <div className="map-top">
              <header className="map-head">
                <div className="map-head-copy">
                  <Link className="map-return" href="/app">
                    <span aria-hidden="true">←</span> Citadelle
                  </Link>
                  <p className="map-overline">Parcours {String(course + 1).padStart(2, "0")}</p>
                  <h1>{territory.title}</h1>
                  <p className="map-progress">
                    {done} sur {territory.lessonCount} leçons terminées
                  </p>
                </div>
                <button
                  type="button"
                  className="map-view-toggle"
                  onClick={() => setView(showMap ? "list" : "map")}
                  disabled={fallback}
                  aria-label={showMap ? "Afficher la vue liste" : "Afficher la vue carte"}
                >
                  {fallback ? "Vue liste" : showMap ? "Vue liste" : "Vue carte"}
                </button>
              </header>

              <div className="map-course-rail" role="tablist" aria-label="Parcours du royaume">
                {territories.map((item, index) => {
                  const finished = item.levels.filter((entry) => entry.completed).length;
                  const open = item.levels.some((entry) => entry.unlocked);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={course === index}
                      className={`map-course${course === index ? " map-course-active" : ""}${open ? "" : " map-course-locked"}`}
                      onClick={() => setChosenCourse(index)}
                    >
                      <span className="map-course-number">{String(index + 1).padStart(2, "0")}</span>
                      <span className="map-course-title">{item.title}</span>
                      <span className="map-course-count">
                        {finished}/{item.lessonCount}
                      </span>
                    </button>
                  );
                })}
              </div>

              {fallback ? (
                <p className="map-fallback" role="status">
                  La carte 3D n’est pas disponible. La vue liste reste jouable.
                </p>
              ) : null}
            </div>

            {showMap ? (
              <WorldMap3D
                key={territory.id}
                courseSlug={territory.slug}
                nodes={levels.map((item) => ({
                  id: item.id,
                  title: item.title,
                  order: item.order,
                  unlocked: item.unlocked,
                  completed: item.completed,
                  isNext: player?.nextLevel?.id === item.id,
                }))}
                selected={selected}
                onSelect={select}
                onFallback={() => setFallback(true)}
              />
            ) : (
              <MapLessonList levels={levels} courseTitle={territory.title} selected={selected} onSelect={select} />
            )}

            {showMap && level ? (
              <aside className="map-lesson-card" aria-live="polite">
                <p className="map-lesson-overline">
                  Leçon {level.order} sur {level.courseLessonCount}
                  {level.completed ? " · terminée" : ""}
                </p>
                <h2>{level.title}</h2>
                {level.unlocked ? (
                  <Link className="map-play" href={`/app/level/${level.id}`}>
                    {level.completed ? "Rejouer la leçon" : "Jouer cette leçon"}
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <p className="map-locked">Termine la leçon précédente pour ouvrir cette étape.</p>
                )}
              </aside>
            ) : null}
          </>
        )}
      </div>
      <GameNavigation current="map" />
    </main>
  );
}
