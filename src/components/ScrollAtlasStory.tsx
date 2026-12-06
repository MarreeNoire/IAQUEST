"use client";

import { useEffect, useRef, useState } from "react";
import { RealmScene3D, type RealmRegion } from "@/components/RealmScene3D";

export type AtlasChapter = {
  title: string;
  text: string;
  label: string;
  regionIndex?: number;
};

export function ScrollAtlasStory({ chapters, regions }: { chapters: AtlasChapter[]; regions: RealmRegion[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(media.matches);
    updateMotion();
    media.addEventListener("change", updateMotion);
    return () => media.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const update = () => {
      frameRef.current = 0;
      const rect = section.getBoundingClientRect();
      const range = Math.max(1, rect.height - window.innerHeight);
      const next = reducedMotion ? 0 : Math.max(0, Math.min(1, -rect.top / range));
      setProgress((current) => Math.abs(current - next) < 0.004 ? current : next);
      const chapter = Math.min(chapters.length - 1, Math.floor(next * chapters.length));
      setActiveChapter((current) => current === chapter ? current : chapter);
    };
    const schedule = () => {
      if (!frameRef.current) frameRef.current = window.requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    };
  }, [chapters.length, reducedMotion]);

  return <section ref={sectionRef} className={`atlas-story${reducedMotion ? " atlas-story-still" : ""}`} aria-label="Parcours des cours IAMODE">
    <div className="atlas-story-stage">
      <div className="atlas-stage-heading"><span>Les parcours</span><span>{String(activeChapter + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span></div>
      <RealmScene3D progress={progress} regions={regions} selectedRegion={chapters[activeChapter]?.regionIndex ?? -1} className="atlas-story-scene"/>
      <div className="atlas-map-caption"><strong>{chapters[activeChapter]?.label}</strong><span>Un parcours complet, à suivre dans IAMODE</span></div>
      <div className="atlas-scroll-track" aria-hidden="true"><span style={{ transform: `scaleX(${reducedMotion ? 0 : progress})` }}/></div>
    </div>
    <div className="atlas-chapters">
      {chapters.map((chapter, index) => <article className={`atlas-chapter${activeChapter === index ? " atlas-chapter-active" : ""}`} key={chapter.title} aria-current={activeChapter === index ? "step" : undefined}>
        <p className="atlas-chapter-label">{chapter.label}</p>
        <h3>{chapter.title}</h3>
        <p>{chapter.text}</p>
      </article>)}
    </div>
  </section>;
}
