"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import type { QuizItemResult } from "@/lib/quiz";

type ExamQuestion = { id: string; prompt: string; options: { id: string; label: string }[] };
type Exam = {
  course: { slug: string; title: string; description: string; outcome: string };
  questions: ExamQuestion[];
  questionCount: number;
  availableQuestions: number;
  passingScore: number;
};
type Certification = { code: string; score: number; total: number; percent: number; awardedAt: string };
type Result = {
  total: number;
  correct: number;
  percent: number;
  passed: boolean;
  passingScore: number;
  items: QuizItemResult[];
  certification: Certification | null;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}

export default function CertificationExamPage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug ?? "";
  const [exam, setExam] = useState<Exam | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    fetch(`/api/certifications/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "L’examen n’est pas disponible.");
        if (!cancelled) setExam(data as Exam);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "L’examen n’est pas disponible.");
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [slug, attempt]);

  function newExam() {
    setExam(null);
    setAnswers({});
    setResult(null);
    setError("");
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  async function submitExam(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!exam) return;
    const unanswered = exam.questions.filter((question) => !answers[question.id]);
    if (unanswered.length) {
      setError(`Réponds aux ${unanswered.length} question${unanswered.length > 1 ? "s" : ""} restante${unanswered.length > 1 ? "s" : ""} avant de valider.`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/certifications/${encodeURIComponent(slug)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          answers: exam.questions.map((question) => ({ questionId: question.id, optionId: answers[question.id] })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Ton examen n’a pas pu être corrigé.");
      setResult(data as Result);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Ton examen n’a pas pu être corrigé.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <AppShell title="Examen de certification" current="certifications"><p className="service-state" role="status">L’examen se prépare…</p></AppShell>;

  if (error && !exam) return <AppShell title="Examen de certification" current="certifications">
    <p className="service-state" role="alert">{error}</p>
    <Link className="text-action" href="/app/certifications">← Revenir aux certifications</Link>
  </AppShell>;

  if (!exam) return <AppShell title="Examen de certification" current="certifications"><p className="service-state" role="status">Cet examen n’est pas disponible.</p></AppShell>;

  return <AppShell title={`Certification · ${exam.course.title}`} current="certifications" intro={exam.course.description}>
    <header className="certification-exam-head">
      <p className="game-kicker">Examen de certification</p>
      <p>{exam.questionCount} questions tirées des {exam.availableQuestions} du parcours · <strong>{exam.passingScore} % de bonnes réponses</strong> pour être certifié.</p>
      <Link className="text-action" href="/app/certifications">← Toutes les certifications</Link>
    </header>

    {result ? <section className={`certification-result${result.passed ? " certification-result-passed" : ""}`} aria-live="polite">
      <p className="certification-result-score"><strong>{result.percent}<small> / 100</small></strong><span>{result.correct} bonnes réponses sur {result.total}</span></p>
      <h2>{result.passed ? "Certification obtenue" : "Certification non obtenue"}</h2>
      <p>{result.passed
        ? `Tu maîtrises les bases de « ${exam.course.title} ». Ta certification est enregistrée sur ton profil.`
        : `Il fallait ${result.passingScore} % de bonnes réponses. Relis les leçons du parcours, puis retente l’examen : un nouveau tirage de questions t’attend.`}</p>

      {result.certification && <div className="certification-award certification-award-large">
        <p className="certification-code">{result.certification.code}</p>
        <p>Délivrée le {formatDate(result.certification.awardedAt)} · meilleur score : {result.certification.percent} / 100</p>
      </div>}

      <ol className="certification-review">
        {exam.questions.map((question, index) => {
          const item = result.items.find((entry) => entry.questionId === question.id);
          return <li key={question.id} className={`certification-review-item${item?.correct ? " is-correct" : ""}`}>
            <p className="certification-review-prompt">{index + 1}. {question.prompt}</p>
            <p className="certification-review-answer">{item?.correct ? "✓" : "✗"} {item?.chosenLabel ?? "Sans réponse"}{item?.correct ? "" : ` · réponse attendue : ${item?.answerLabel}`}</p>
            {item && <p className="certification-review-note">{item.explanation}</p>}
          </li>;
        })}
      </ol>

      <div className="certification-result-actions">
        <button className="game-button" type="button" onClick={newExam}>Nouvel examen</button>
        <Link className="text-action" href="/app/certifications">Revenir aux certifications</Link>
      </div>
    </section> : <form className="certification-exam" onSubmit={submitExam}>
      <ol className="quiz-list">
        {exam.questions.map((question, index) => <li key={question.id} className="quiz-question">
          <fieldset>
            <legend>{index + 1}. {question.prompt}</legend>
            {question.options.map((option) => <label key={option.id} className="quiz-option">
              <input
                type="radio"
                name={`certification-${question.id}`}
                value={option.id}
                checked={answers[question.id] === option.id}
                onChange={() => {
                  setAnswers((current) => ({ ...current, [question.id]: option.id }));
                  if (error) setError("");
                }}
              />
              <span>{option.label}</span>
            </label>)}
          </fieldset>
        </li>)}
      </ol>
      {error && <p className="mission-message" role="alert">{error}</p>}
      <div className="certification-submit">
        <span>{Object.keys(answers).length} / {exam.questions.length} réponses</span>
        <button className="game-button game-button-gold" type="submit" disabled={busy} aria-busy={busy}>{busy ? "Correction…" : "Valider mon examen"}</button>
      </div>
    </form>}
  </AppShell>;
}
