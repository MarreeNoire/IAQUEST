"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useGame } from "@/components/GameProvider";

type LessonDetails = {
  id: string;
  title: string;
  courseSlug: string;
  courseTitle: string;
  courseDescription: string;
  duration: string;
  order: number;
  courseLessonCount: number;
  objective: string;
  lesson: string;
  example: string;
  exercise: string;
  correction: string;
  completed: boolean;
};

type AttemptResult = {
  score: number;
  feedback: string[];
  criteria: { context: boolean; tone: boolean; format: boolean; constraints: boolean };
  completed: boolean;
  xpAwarded: number;
  livesRemaining: number;
};

const criterionLabels: Record<keyof AttemptResult["criteria"], string> = {
  context: "Le contexte est assez précis",
  tone: "Le ton est indiqué",
  format: "Le résultat attendu est cadré",
  constraints: "Les limites importantes sont nommées",
};

type LoadedLesson = { levelId: string; lesson: LessonDetails | null; error: string };

export function CourseLesson({ levelId }: { levelId: string }) {
  const { territories, player, refresh, error: gameError } = useGame();
  const sessionReady = Boolean(player);
  const [loaded, setLoaded] = useState<LoadedLesson | null>(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const answerRef = useRef<HTMLTextAreaElement>(null);
  const lesson = loaded?.levelId === levelId ? loaded.lesson : null;
  const loadError = loaded?.levelId === levelId ? loaded.error : "";
  const loading = loaded?.levelId !== levelId;

  useEffect(() => {
    // Attendre la session invitée : sinon la première visite reçoit une erreur 401.
    if (!sessionReady) return;
    let cancelled = false;
    fetch(`/api/lessons/${encodeURIComponent(levelId)}`, { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Cette leçon n’est pas disponible.");
        if (!cancelled) setLoaded({ levelId, lesson: data as LessonDetails, error: "" });
      })
      .catch((reason: unknown) => {
        if (!cancelled) setLoaded({ levelId, lesson: null, error: reason instanceof Error ? reason.message : "La leçon n’a pas pu être chargée." });
      });
    return () => { cancelled = true; };
  }, [levelId, sessionReady]);

  const territory = lesson ? territories.find((item) => item.slug === lesson.courseSlug) : undefined;
  const lessonIndex = territory?.levels.findIndex((item) => item.id === levelId) ?? -1;
  const nextLevel = lessonIndex >= 0 ? territory?.levels[lessonIndex + 1] : undefined;
  const previousLevel = lessonIndex > 0 ? territory?.levels[lessonIndex - 1] : undefined;

  async function submitExercise(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answer.trim()) {
      setError("Écris ta réponse avant de l’évaluer.");
      answerRef.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/attempts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ levelId, prompt: answer }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Ta réponse n’a pas pu être évaluée.");
      setResult(data as AttemptResult);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Ta réponse n’a pas pu être évaluée.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <AppShell title="Leçon IAMODE">{gameError ? <p className="service-state" role="alert">{gameError}</p> : <p className="service-state" role="status">La leçon se prépare…</p>}</AppShell>;
  if (loadError) return <AppShell title="Leçon IAMODE"><p className="service-state" role="alert">{loadError}</p><Link href="/app/map" className="text-action">Retourner à la carte</Link></AppShell>;
  if (!lesson) return <AppShell title="Leçon IAMODE"><p className="service-state" role="status">Cette leçon n’est pas disponible.</p></AppShell>;

  return <AppShell title={lesson.title} intro={lesson.courseDescription}>
    <article className="course-lesson">
      <div className="course-lesson-meta">
        <p className="mission-kicker">{lesson.courseTitle}</p>
        <span className="challenge-time">Étape {lesson.order} / {lesson.courseLessonCount}</span>
      </div>

      <section className="lesson-card course-lesson-section" aria-labelledby="course-objective">
        <h3 id="course-objective">Ce que tu vas apprendre</h3>
        <p>{lesson.objective}</p>
      </section>

      <section className="lesson-card course-lesson-section" aria-labelledby="course-explanation">
        <h3 id="course-explanation">À retenir</h3>
        <div className="course-lesson-prose">{lesson.lesson.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      </section>

      <section className="lesson-example course-lesson-section" aria-labelledby="course-example">
        <h3 id="course-example">Exemple</h3>
        <p>{lesson.example}</p>
      </section>

      <section className="exercise-card course-exercise" aria-labelledby="course-exercise-title">
        <h3 id="course-exercise-title">À toi d’essayer</h3>
        <p>{lesson.exercise}</p>
        <p className="scoring-note">Écris une réponse précise. Le retour tient compte de sa clarté, des consignes suivies et des vérifications proposées.</p>
        <form onSubmit={submitExercise}>
          <label htmlFor="lesson-answer">Ta réponse</label>
          <textarea id="lesson-answer" ref={answerRef} className="course-answer" value={answer} onChange={(event) => { setAnswer(event.target.value); if (error) setError(""); }} maxLength={1200} rows={6} aria-invalid={!answer.trim() && error ? true : undefined} aria-describedby="lesson-answer-count" />
          <div className="course-answer-footer"><span id="lesson-answer-count">{answer.length} / 1 200 caractères</span><button className="game-button game-button-gold" type="submit" disabled={busy} aria-busy={busy}>{busy ? "Évaluation…" : "Évaluer ma réponse"}</button></div>
        </form>
        {error && <p className="mission-message" role="alert">{error}</p>}

        {result && <div className="course-evaluation" aria-live="polite">
          <div className="course-score"><span>Résultat</span><strong>{result.score}<small> / 100</small></strong><p>{result.completed ? `Étape validée · ${result.xpAwarded} XP gagnés` : result.score === 0 ? "Réponse non évaluée : reprends l’exercice avant de réessayer." : "Continue à préciser ta réponse pour débloquer l’étape suivante."}</p></div>
          <ul className="mission-criteria">{(Object.entries(result.criteria) as [keyof AttemptResult["criteria"], boolean][]).map(([key, complete]) => <li className={complete ? "criterion-complete" : ""} key={key}>{complete ? "✓" : "·"} {criterionLabels[key]}</li>)}</ul>
          <p className="course-lives">Essais restants aujourd’hui : {result.livesRemaining}</p>
          <details className="worked-correction" open={result.completed}>
            <summary>Comparer avec le corrigé</summary>
            <p>{lesson.correction}</p>
          </details>
          {result.feedback.length > 0 && <p className="course-feedback">À améliorer : {result.feedback.join(" ")}</p>}
        </div>}
      </section>

      <nav className="course-lesson-nav" aria-label="Navigation des leçons">
        {previousLevel?.unlocked && <Link className="text-action" href={`/app/level/${previousLevel.id}`}>← Étape précédente</Link>}
        <Link className="text-action" href="/app/map">Retour à la carte</Link>
        {nextLevel?.unlocked && <Link className="game-button game-button-gold" href={`/app/level/${nextLevel.id}`}>Étape suivante →</Link>}
      </nav>
    </article>
  </AppShell>;
}
