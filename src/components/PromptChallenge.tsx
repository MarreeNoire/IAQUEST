"use client";

import { useEffect, useMemo, useState } from "react";
import { demo } from "@/config/demo";

type Feedback = { label: string; complete: boolean };

function reviewPrompt(value: string) {
  const prompt = value.trim().toLocaleLowerCase("fr-FR");
  if (prompt === demo.challenge.weakPrompt) {
    return {
      score: demo.challenge.weakScore,
      criteria: [
        { label: "Le ton reste à préciser.", complete: false },
        { label: "On ne sait pas de quel client il s’agit.", complete: false },
        { label: "Le format du message manque.", complete: false }
      ] satisfies Feedback[]
    };
  }

  const checks = [
    { label: "Tu as donné le contexte du client.", test: /client|facture|paiement|payé/.test(prompt), points: 19 },
    { label: "Le ton souhaité est clair.", test: /poli|ferme|professionnel|courtois/.test(prompt), points: 19 },
    { label: "La longueur ou la forme est précisée.", test: /trois|3 lignes?|court|format|maximum/.test(prompt), points: 19 },
    { label: "Un détail aide à situer la relance.", test: /mars|m'appelle|je m'appelle|tutoie|échéance/.test(prompt), points: 15 }
  ];
  const complete = checks.filter((item) => item.test);
  const score = Math.min(91, 20 + complete.reduce((sum, item) => sum + item.points, 0));
  return {
    score,
    criteria: checks.map(({ label, test }) => ({ label, complete: test }))
  };
}

export function PromptChallenge() {
  const [prompt, setPrompt] = useState<string>(demo.challenge.weakPrompt);
  const [result, setResult] = useState<ReturnType<typeof reviewPrompt> | null>(null);
  const [displayScore, setDisplayScore] = useState(0);
  const [visibleCriteria, setVisibleCriteria] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const criteria = useMemo(() => result?.criteria ?? [], [result]);

  useEffect(() => {
    if (!result) return;
    const target = result.score;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const frame = window.requestAnimationFrame(() => {
        setDisplayScore(target);
        setVisibleCriteria(result.criteria.length);
      });
      return () => window.cancelAnimationFrame(frame);
    }
    const started = performance.now();
    let frame = 0;
    const revealTimers: number[] = [];
    result.criteria.forEach((_, index) => {
      revealTimers.push(window.setTimeout(() => setVisibleCriteria(index + 1), (index + 1) * 110));
    });
    const draw = (now: number) => {
      const progress = Math.min(1, (now - started) / 420);
      setDisplayScore(Math.round(target * progress));
      if (progress < 1) frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frame);
      revealTimers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [result]);

  useEffect(() => {
    if (!celebrate) return;
    const timer = window.setTimeout(() => setCelebrate(false), 1000);
    return () => window.clearTimeout(timer);
  }, [celebrate]);

  function evaluate(value = prompt) {
    const next = reviewPrompt(value);
    setResult(next);
    setDisplayScore(0);
    setVisibleCriteria(0);
    setAnnouncement(`Ta consigne obtient ${next.score} sur 100.`);
    setCelebrate(next.score >= 80);
  }

  function useCorrection() {
    setPrompt(demo.challenge.improvedPrompt);
    evaluate(demo.challenge.improvedPrompt);
  }

  return (
    <section className="prompt-challenge" aria-labelledby="challenge-title">
      <div className="challenge-heading">
        <div>
          <p className="challenge-label">Petit exercice</p>
          <h2 id="challenge-title">La relance de facture</h2>
        </div>
        <span className="challenge-time">5 min</span>
      </div>
      <p className="challenge-objective"><strong>Objectif</strong>{demo.challenge.objective}</p>
      <label className="challenge-prompt-label" htmlFor="challenge-prompt">Ta consigne</label>
      <textarea
        id="challenge-prompt"
        className="challenge-input"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        rows={3}
        maxLength={500}
        spellCheck
      />
      <div className="challenge-actions">
        <button className="challenge-test" type="button" onClick={() => evaluate()}>Évaluer ma consigne</button>
        <span>Chaque détail demandé compte dans le résultat.</span>
      </div>
      <div className={`challenge-result${celebrate ? " challenge-result-celebrate" : ""}`} aria-live="off">
        <div className="challenge-score-block">
          <span>{result ? "Résultat" : "À toi d’essayer"}</span>
          <strong aria-hidden="true">{result ? displayScore : "—"}<small>{result ? "/100" : ""}</small></strong>
        </div>
        <ul className="challenge-feedback">
          {criteria.length ? criteria.slice(0, visibleCriteria).map((item) => (
            <li className={item.complete ? "criterion-complete" : ""} key={item.label}>
              <span aria-hidden="true">{item.complete ? "✓" : "—"}</span>{item.label}
            </li>
          )) : <li className="challenge-placeholder">Évalue ta consigne pour voir ce qui y figure déjà.</li>}
        </ul>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</p>
      <button className="challenge-correction" type="button" onClick={useCorrection}>
        Afficher un exemple de consigne
      </button>
    </section>
  );
}
