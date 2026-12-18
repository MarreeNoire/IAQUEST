"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

type AudioMode = "lesson" | "summary";
type AudioStatus = "idle" | "playing" | "paused";
type Progress = { current: number; total: number };
type SpeechState = { chunks: string[]; index: number; mode: AudioMode; token: number };

const RATES = [
  { value: 0.8, label: "0,8×" },
  { value: 1, label: "1×" },
  { value: 1.25, label: "1,25×" },
  { value: 1.5, label: "1,5×" },
] as const;

function splitSentences(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  return clean.split(/(?<=[.!?…])\s+/).map((part) => part.trim()).filter(Boolean);
}

function firstSentence(paragraph: string): string {
  const match = paragraph.replace(/\s+/g, " ").trim().match(/^.*?[.!?…](?:[»”"])?(?=\s|$)/);
  return (match?.[0] ?? paragraph).trim();
}

export function buildLessonSummary(title: string, objective: string, paragraphs: string[]): string {
  const sentences = paragraphs.map(firstSentence).filter(Boolean);
  const max = 8;
  let picked = sentences;
  if (sentences.length > max) {
    picked = Array.from({ length: max }, (_, index) => sentences[Math.round((index * (sentences.length - 1)) / (max - 1))]);
  }
  return [`Résumé de la leçon : ${title}.`, objective, ...picked].join(" ");
}

export function LessonAudio({ title, objective, lessonText, example }: { title: string; objective: string; lessonText: string; example: string }) {
  const supported = useSyncExternalStore(
    () => () => {},
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    () => false,
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [rate, setRate] = useState<number>(1);
  const [mode, setMode] = useState<AudioMode | null>(null);
  const [status, setStatus] = useState<AudioStatus>("idle");
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState("");
  const speechRef = useRef<SpeechState>({ chunks: [], index: 0, mode: "lesson", token: 0 });
  const utteranceRefs = useRef<SpeechSynthesisUtterance[]>([]);

  const paragraphs = useMemo(() => lessonText.split("\n\n").map((paragraph) => paragraph.trim()).filter(Boolean), [lessonText]);
  const lessonChunks = useMemo(
    () => [title, objective, ...paragraphs, `Exemple concret : ${example}`].flatMap(splitSentences),
    [title, objective, paragraphs, example],
  );
  const summaryText = useMemo(() => buildLessonSummary(title, objective, paragraphs), [title, objective, paragraphs]);
  const summaryChunks = useMemo(() => splitSentences(summaryText), [summaryText]);
  const frenchVoices = useMemo(() => voices.filter((voice) => voice.lang.toLowerCase().startsWith("fr")), [voices]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => setVoices(synth.getVoices());
    loadVoices();
    synth.onvoiceschanged = loadVoices;
    return () => {
      synth.onvoiceschanged = null;
      speechRef.current.token += 1;
      synth.cancel();
    };
  }, []);

  function start(nextMode: AudioMode, fromIndex = 0, nextRate = rate) {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const chunks = nextMode === "summary" ? summaryChunks : lessonChunks;
    if (chunks.length === 0) return;
    const token = speechRef.current.token + 1;
    synth.cancel();
    speechRef.current = { chunks, index: fromIndex, mode: nextMode, token };
    utteranceRefs.current = [];
    setMode(nextMode);
    setStatus("playing");
    setProgress({ current: fromIndex, total: chunks.length });
    setError("");
    // Attendre que le moteur vocal termine l'arrêt précédent avant de relancer.
    window.setTimeout(() => {
      const speech = speechRef.current;
      if (speech.token !== token) return;
      const currentVoices = synth.getVoices();
      const currentFrench = currentVoices.filter((voice) => voice.lang.toLowerCase().startsWith("fr"));
      const voice = currentVoices.find((item) => item.voiceURI === voiceURI)
        ?? currentFrench.find((item) => item.lang.toLowerCase() === "fr-fr")
        ?? currentFrench[0];
      for (let index = fromIndex; index < chunks.length; index += 1) {
        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = voice?.lang ?? "fr-FR";
        if (voice) utterance.voice = voice;
        utterance.rate = nextRate;
        utterance.onstart = () => {
          if (speechRef.current.token !== token) return;
          speechRef.current.index = index;
          setProgress({ current: index + 1, total: chunks.length });
        };
        utterance.onend = () => {
          if (speechRef.current.token !== token) return;
          if (index === chunks.length - 1) {
            setStatus("idle");
            setMode(null);
            setProgress(null);
          }
        };
        utterance.onerror = (event) => {
          if (speechRef.current.token !== token) return;
          if (event.error === "interrupted" || event.error === "canceled") return;
          speechRef.current.token += 1;
          synth.cancel();
          setStatus("idle");
          setMode(null);
          setProgress(null);
          setError("La lecture audio s’est arrêtée. Réessaie.");
        };
        utteranceRefs.current.push(utterance);
        synth.speak(utterance);
      }
    }, 80);
  }

  function pause() {
    if (!supported) return;
    speechRef.current.token += 1;
    window.speechSynthesis.cancel();
    setStatus("paused");
  }

  function resume() {
    if (!supported || !speechRef.current.mode) return;
    start(speechRef.current.mode, speechRef.current.index);
  }

  function stop() {
    if (!supported) return;
    speechRef.current.token += 1;
    window.speechSynthesis.cancel();
    setStatus("idle");
    setMode(null);
    setProgress(null);
    setError("");
  }

  function changeRate(value: number) {
    setRate(value);
    if (status === "playing" && speechRef.current.mode) start(speechRef.current.mode, speechRef.current.index, value);
  }

  function changeVoice(value: string) {
    setVoiceURI(value);
    if (status === "playing" && speechRef.current.mode) start(speechRef.current.mode, speechRef.current.index);
  }

  if (!supported) return null;

  const active = status !== "idle";
  const percent = progress && progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;
  const label = mode === "summary" ? "Résumé" : "Cours";
  const stateLabel = status === "paused" ? "en pause" : "en cours de lecture";

  return <section className="lesson-audio" aria-label="Écouter la leçon">
    <div className="lesson-audio-head">
      <div>
        <p className="lesson-audio-kicker">Écouter</p>
        <p className="lesson-audio-title">
          {active ? `${label} ${stateLabel}` : "Écoute le cours ou son résumé"}
        </p>
      </div>
      <p className="lesson-audio-note">La lecture utilise la voix de ton navigateur. Tu peux mettre en pause, changer la vitesse ou arrêter à tout moment.</p>
    </div>

    <div className="lesson-audio-actions">
      <button
        type="button"
        className={`game-button${mode === "lesson" && active ? " game-button-gold" : ""}`}
        aria-pressed={mode === "lesson" && active}
        onClick={() => start("lesson")}
      >
        Écouter le cours
      </button>
      <button
        type="button"
        className={`game-button${mode === "summary" && active ? " game-button-gold" : ""}`}
        aria-pressed={mode === "summary" && active}
        onClick={() => start("summary")}
      >
        Résumé audio
      </button>
      {status === "playing" && <button type="button" className="game-button" onClick={pause}>Pause</button>}
      {status === "paused" && <button type="button" className="game-button game-button-gold" onClick={resume}>Reprendre</button>}
      {active && <button type="button" className="game-button" onClick={stop}>Arrêter</button>}
    </div>

    {active && progress && <div className="lesson-audio-progress">
      <div className="lesson-audio-bar" aria-hidden="true"><span style={{ width: `${percent}%` }} /></div>
      <p className="lesson-audio-status" role="status" aria-live="polite">
        {label} · {stateLabel} · {progress.current} / {progress.total}
      </p>
    </div>}

    {error && <p className="lesson-audio-error" role="alert">{error}</p>}

    <div className="lesson-audio-options">
      <label>
        <span>Vitesse</span>
        <select value={rate} onChange={(event) => changeRate(Number(event.target.value))}>
          {RATES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      {frenchVoices.length > 1 && <label>
        <span>Voix</span>
        <select value={voiceURI} onChange={(event) => changeVoice(event.target.value)}>
          <option value="">Automatique</option>
          {frenchVoices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>)}
        </select>
      </label>}
    </div>
  </section>;
}
