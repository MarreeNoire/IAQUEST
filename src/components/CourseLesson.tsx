"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { LessonAudio } from "@/components/LessonAudio";
import { useGame } from "@/components/GameProvider";
import type { QuizItemResult, QuizQuestionView } from "@/lib/quiz";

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
  quiz: QuizQuestionView[];
  completed: boolean;
  bestScore: number;
};

type LessonQuizResult = {
  total: number;
  correct: number;
  score: number;
  passed: boolean;
  bestScore: number;
  xpAwarded: number;
  completed: boolean;
  items: QuizItemResult[];
};

type LoadedLesson = { levelId: string; lesson: LessonDetails | null; error: string };

export function CourseLesson({ levelId }: { levelId: string }) {
  const { territories, player, refresh, error: gameError } = useGame();
  const sessionReady = Boolean(player);
  const [loaded, setLoaded] = useState<LoadedLesson | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<LessonQuizResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lesson = loaded?.levelId === levelId ? loaded.lesson : null;
  const loadError = loaded?.levelId === levelId ? loaded.error : "";
  const loading = loaded?.levelId !== levelId;

  useEffect(() => {
    // Attendre la session : sinon la première visite reçoit une erreur 401.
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
  const courseLevels = territory?.levels ?? [];
  const lessonIndex = courseLevels.findIndex((item) => item.id === levelId);
  const nextLevel = lessonIndex >= 0 ? courseLevels[lessonIndex + 1] : undefined;
  const previousLevel = lessonIndex > 0 ? courseLevels[lessonIndex - 1] : undefined;
  const completedCount = courseLevels.filter((level) => level.completed).length;
  const coursePercent = lesson && lesson.courseLessonCount > 0
    ? Math.round((completedCount / lesson.courseLessonCount) * 100)
    : 0;
  const answered = lesson ? lesson.quiz.filter((question) => answers[question.id]).length : 0;

  async function submitQuiz(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lesson) return;
    if (answered < lesson.quiz.length) {
      setError(`Réponds aux ${lesson.quiz.length - answered} question${lesson.quiz.length - answered > 1 ? "s" : ""} restante${lesson.quiz.length - answered > 1 ? "s" : ""} avant de vérifier.`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/lessons/${encodeURIComponent(levelId)}/quiz`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          answers: lesson.quiz.map((question) => ({ questionId: question.id, optionId: answers[question.id] })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Ton questionnaire n’a pas pu être corrigé.");
      setResult(data as LessonQuizResult);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Ton questionnaire n’a pas pu être corrigé.");
    } finally {
      setBusy(false);
    }
  }

  function retryQuiz() {
    setAnswers({});
    setResult(null);
    setError("");
  }

  if (loading) return <AppShell title="Leçon IAMODE">{gameError ? <p className="service-state" role="alert">{gameError}</p> : <p className="service-state" role="status">La leçon se prépare…</p>}</AppShell>;
  if (loadError) return <AppShell title="Leçon IAMODE"><p className="service-state" role="alert">{loadError}</p><Link href="/app/map" className="text-action">Retourner à la carte</Link></AppShell>;
  if (!lesson) return <AppShell title="Leçon IAMODE"><p className="service-state" role="status">Cette leçon n’est pas disponible.</p></AppShell>;

  const paragraphs = lesson.lesson.split("\n\n").filter((paragraph) => paragraph.trim());
  const bestScore = result?.bestScore ?? lesson.bestScore;
  const completed = result?.completed ?? lesson.completed;

  return <AppShell title={lesson.title} hideHeading>
    <div className="lesson-page">
      <header className="lesson-hero">
        <div className="lesson-hero-main">
          <p className="lesson-hero-kicker">{lesson.courseTitle}</p>
          <h1>{lesson.title}</h1>
          <p className="lesson-hero-lede">{lesson.objective}</p>
          <dl className="lesson-hero-facts">
            <div><dt>Étape</dt><dd>{lesson.order} / {lesson.courseLessonCount}</dd></div>
            <div><dt>Parcours</dt><dd>{lesson.duration}</dd></div>
            <div><dt>Meilleur score</dt><dd>{bestScore > 0 ? `${bestScore} / 100` : "—"}</dd></div>
          </dl>
        </div>
        <div className="lesson-hero-meter">
          <p className="lesson-hero-meter-label">Progression du parcours</p>
          <p className="lesson-hero-meter-value"><strong>{completedCount}</strong><span> / {lesson.courseLessonCount} leçons</span></p>
          <div className="lesson-hero-bar" aria-hidden="true"><span style={{ width: `${coursePercent}%` }} /></div>
          <p className="lesson-hero-meter-note">
            {coursePercent >= 100
              ? "Parcours terminé · l’examen de certification est ouvert"
              : `Encore ${Math.max(0, lesson.courseLessonCount - completedCount)} leçon${lesson.courseLessonCount - completedCount > 1 ? "s" : ""} avant l’examen de certification`}
          </p>
        </div>
      </header>

      <div className="lesson-layout">
        <article className="lesson-main">
          <LessonAudio key={levelId} title={lesson.title} objective={lesson.objective} lessonText={lesson.lesson} example={lesson.example} />

          <section className="lesson-chapter" aria-labelledby="lesson-retenir">
            <div className="lesson-chapter-head">
              <span className="lesson-chapter-index" aria-hidden="true">01</span>
              <h2 id="lesson-retenir">À retenir</h2>
            </div>
            <div className="lesson-prose">
              {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          </section>

          <figure className="lesson-quote">
            <figcaption>Exemple concret</figcaption>
            <blockquote>{lesson.example}</blockquote>
          </figure>

          <section className="lesson-lab" aria-labelledby="lesson-quiz-title">
            <div className="lesson-chapter-head lesson-chapter-head-inverse">
              <span className="lesson-chapter-index" aria-hidden="true">02</span>
              <h2 id="lesson-quiz-title">Vérifie ta compréhension</h2>
            </div>
            <p className="lesson-lab-brief">{lesson.quiz.length} questions sur cette leçon. Tu peux relire « À retenir » et l’exemple ci-dessus pour retrouver chaque réponse. Valide les {lesson.quiz.length} bonnes réponses pour terminer l’étape, et recommence autant de fois que tu veux.</p>
            {completed && !result && <p className="lesson-lab-done">Étape déjà validée{bestScore > 0 ? ` · meilleur score ${bestScore} / 100` : ""}.</p>}

            {lesson.quiz.length === 0
              ? <p className="lesson-lab-note">Le questionnaire de cette leçon arrive bientôt.</p>
              : <form className="lesson-quiz" onSubmit={submitQuiz}>
                <ol className="lesson-quiz-list">
                  {lesson.quiz.map((question, index) => {
                    const item = result?.items.find((entry) => entry.questionId === question.id);
                    return <li key={question.id} className="lesson-quiz-item">
                      <fieldset disabled={Boolean(result)}>
                        <legend><span className="lesson-quiz-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{question.prompt}</legend>
                        {question.options.map((option) => {
                          const chosen = answers[question.id] === option.id;
                          const state = !item ? "" : option.id === item.answerId ? " is-correct" : chosen ? " is-wrong" : "";
                          return <label key={option.id} className={`lesson-quiz-option${state}`}>
                            <input
                              type="radio"
                              name={`quiz-${question.id}`}
                              value={option.id}
                              checked={chosen}
                              onChange={() => {
                                setAnswers((current) => ({ ...current, [question.id]: option.id }));
                                if (error) setError("");
                              }}
                            />
                            <span>{option.label}</span>
                            {item && option.id === item.answerId && <span className="lesson-quiz-tag">Bonne réponse</span>}
                          </label>;
                        })}
                      </fieldset>
                      {item && !item.correct && <p className="lesson-quiz-hint">{item.explanation}</p>}
                      {item && item.correct && item.explanation && <p className="lesson-quiz-hint is-correct">{item.explanation}</p>}
                    </li>;
                  })}
                </ol>

                {error && <p className="lesson-lab-error" role="alert">{error}</p>}

                {result
                  ? <div className="lesson-quiz-result" aria-live="polite">
                    <p className="lesson-quiz-score"><strong>{result.correct}</strong> / {result.total} bonnes réponses<span>{result.score} / 100</span></p>
                    <p className={`lesson-quiz-verdict${result.passed ? " is-passed" : ""}`}>
                      {result.passed
                        ? `Étape validée${result.xpAwarded > 0 ? ` · ${result.xpAwarded} XP gagnés` : ""}.`
                        : `Il faut ${result.total} bonnes réponses sur ${result.total} pour valider l’étape. Lis les explications, puis réessaie.`}
                    </p>
                    <button className="game-button" type="button" onClick={retryQuiz}>
                      {result.passed ? "Refaire le questionnaire" : "Réessayer"}
                    </button>
                  </div>
                  : <div className="lesson-quiz-submit">
                    <span>{answered} / {lesson.quiz.length} réponses</span>
                    <button className="game-button game-button-gold" type="submit" disabled={busy} aria-busy={busy}>
                      {busy ? "Correction…" : "Vérifier mes réponses"}
                    </button>
                  </div>}
              </form>}
          </section>

          <nav className="lesson-footnav" aria-label="Navigation des leçons">
            {previousLevel?.unlocked
              ? <Link className="lesson-footnav-card" href={`/app/level/${previousLevel.id}`}>
                <span>← Étape précédente</span>
                <strong>{previousLevel.title}</strong>
              </Link>
              : <span className="lesson-footnav-card is-empty" aria-hidden="true" />}
            {nextLevel?.unlocked
              ? <Link className="lesson-footnav-card is-next" href={`/app/level/${nextLevel.id}`}>
                <span>Étape suivante →</span>
                <strong>{nextLevel.title}</strong>
              </Link>
              : <Link className="lesson-footnav-card" href="/app/map">
                <span>Parcours</span>
                <strong>Retour à la carte</strong>
              </Link>}
          </nav>
        </article>

        <aside className="lesson-rail" aria-label="Sommaire du parcours">
          <div className="lesson-rail-card">
            <p className="lesson-rail-kicker">Sommaire</p>
            <h2>{lesson.courseTitle}</h2>
            <ol className="lesson-rail-list">
              {courseLevels.map((level) => {
                const state = level.id === levelId ? "is-current" : level.completed ? "is-done" : level.unlocked ? "is-open" : "is-locked";
                return <li className={state} key={level.id}>
                  {level.unlocked
                    ? <Link href={`/app/level/${level.id}`} aria-current={level.id === levelId ? "step" : undefined}>
                      <span className="lesson-rail-index" aria-hidden="true">{level.completed ? "✓" : String(level.order).padStart(2, "0")}</span>
                      <span>{level.title}</span>
                    </Link>
                    : <div>
                      <span className="lesson-rail-index" aria-hidden="true">{String(level.order).padStart(2, "0")}</span>
                      <span>{level.title}</span>
                      <span className="lesson-rail-lock" aria-label="verrouillée">🔒</span>
                    </div>}
                </li>;
              })}
            </ol>
            <Link className="lesson-rail-back" href="/app/map">← Retour à la carte</Link>
          </div>
        </aside>
      </div>
    </div>
  </AppShell>;
}
