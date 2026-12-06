"use client";

import Link from "next/link";
import type { MapLevel } from "@/components/GameProvider";

type MapLessonListProps = {
  levels: MapLevel[];
  courseTitle: string;
  selected: number;
  onSelect: (index: number) => void;
};

export function MapLessonList({ levels, courseTitle, selected, onSelect }: MapLessonListProps) {
  return (
    <section className="map-list-wrap" aria-label={`Leçons du parcours ${courseTitle}`}>
      <ol className="map-list">
        {levels.map((level, index) => {
          const state = level.completed ? "Terminée" : level.unlocked ? "À jouer" : "Verrouillée";
          return (
            <li
              key={level.id}
              className={`map-list-row${level.unlocked ? "" : " map-list-locked"}`}
              aria-disabled={level.unlocked ? undefined : "true"}
            >
              <button
                type="button"
                className="map-list-select"
                aria-pressed={selected === index}
                onClick={() => onSelect(index)}
              >
                <span className="map-list-number">{String(level.order).padStart(2, "0")}</span>
                <span className="map-list-copy">
                  <strong>{level.title}</strong>
                  <small>{state}</small>
                </span>
              </button>
              {level.unlocked ? (
                <Link className="map-list-play" href={`/app/level/${level.id}`}>
                  {level.completed ? "Rejouer" : "Jouer"}
                  <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <span className="map-list-lock" aria-hidden="true">
                  ✦
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
