"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { EXAM_SIZE } from "@/lib/certification";

type Certification = { code: string; score: number; total: number; percent: number; awardedAt: string };
type Course = {
  slug: string;
  title: string;
  description: string;
  outcome: string;
  lessonCount: number;
  completedLessons: number;
  questionCount: number;
  availableQuestions: number;
  passingScore: number;
  eligible: boolean;
  certified: Certification | null;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}

export default function CertificationsPage() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/certifications", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Les certifications ne sont pas disponibles.");
        return data as { courses: Course[] };
      })
      .then((data) => { if (!cancelled) setCourses(data.courses); })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "Les certifications ne sont pas disponibles.");
      });
    return () => { cancelled = true; };
  }, []);

  return <AppShell title="Certifications" current="certifications" intro="Termine un parcours, passe son examen, puis reçois ta certification IAMODE.">
    <section className="certification-intro">
      <h2>Comment ça marche</h2>
      <p>Les questionnaires ne sont plus dans les leçons. Chaque parcours terminé ouvre un examen de {EXAM_SIZE} questions tirées de ses cours. Il faut <strong>80 % de bonnes réponses</strong> pour obtenir la certification, avec un code unique à présenter.</p>
    </section>

    {error && <p className="service-state" role="alert">{error}</p>}
    {!error && !courses && <p className="service-state" role="status">Les certifications se préparent…</p>}

    {courses && courses.length === 0 && <p className="service-state" role="status">Aucun parcours n’est disponible pour le moment.</p>}

    {courses && courses.length > 0 && <div className="certification-grid">
      {courses.map((course) => {
        const percent = course.lessonCount > 0 ? Math.round((course.completedLessons / course.lessonCount) * 100) : 0;
        const remaining = Math.max(0, course.lessonCount - course.completedLessons);
        const state = course.certified ? "Certifiée" : course.eligible ? "Examen ouvert" : "À débloquer";
        return <article className={`certification-card${course.certified ? " certification-card-awarded" : ""}`} key={course.slug}>
          <div className="certification-card-head">
            <span className="certification-seal" aria-hidden="true">✦</span>
            <div>
              <h2>{course.title}</h2>
              <p className="certification-state">{state}</p>
            </div>
          </div>
          <p className="certification-copy">{course.description}</p>
          <div className="certification-meter" aria-hidden="true"><span style={{ width: `${percent}%` }} /></div>
          <p className="certification-progress">{course.completedLessons}/{course.lessonCount} leçons · {percent} %</p>

          {course.certified ? <div className="certification-award">
            <p className="certification-code">{course.certified.code}</p>
            <p>Obtenue le {formatDate(course.certified.awardedAt)} · {course.certified.percent} / 100</p>
          </div> : <div className="certification-foot">
            <span>{course.questionCount} questions · {course.passingScore} % requis</span>
            {course.eligible
              ? <Link className="game-button game-button-gold" href={`/app/certifications/${course.slug}`}>Passer l’examen</Link>
              : <Link className="game-button" href={`/app/map?parcours=${encodeURIComponent(course.slug)}`}>{remaining > 0 ? `Encore ${remaining} leçon${remaining > 1 ? "s" : ""}` : "Continuer le parcours"}</Link>}
          </div>}
          {course.certified && <div className="certification-foot">
            <span>{course.questionCount} questions · {course.passingScore} % requis</span>
            <Link className="text-action" href={`/app/certifications/${course.slug}`}>Repasser l’examen →</Link>
          </div>}
        </article>;
      })}
    </div>}
  </AppShell>;
}
