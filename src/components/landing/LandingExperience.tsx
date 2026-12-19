"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { resetScene, sceneState, type SceneTarget } from "./scene-state";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export type LandingCourse = { slug: string; title: string; description: string; lessons: number; duration: string };
export type LandingChapter = { number: string; kicker: string; title: string; text: string; points?: string[] };
export type LandingStep = { title: string; text: string };
export type LandingFaq = { question: string; answer: string };

type Props = {
  signedIn: boolean;
  siteName: string;
  courseCount: number;
  lessonCount: number;
  courses: LandingCourse[];
  chapters: LandingChapter[];
  steps: LandingStep[];
  faq: LandingFaq[];
};

/** États de scène atteints au fil des chapitres. */
const CHAPTER_SCENES: Partial<SceneTarget>[] = [
  { camX: 0.6, camY: 1.7, camZ: 6.4, focusY: 0.05, rotY: 1.5, rotX: -0.06, scale: 0.9, glow: 0.22, spread: 0.88, ringSpeed: 0.1, accent: "#5E8C80", rim: "#2E5B57" },
  { camX: 0, camY: 2.1, camZ: 7.6, focusY: 0.1, rotY: 2.45, rotX: 0.04, scale: 0.84, glow: 0.46, spread: 1.2, ringSpeed: 0.22, accent: "#E1C37E", rim: "#7FA79B" },
  { camX: 3.4, camY: 2.5, camZ: 6.4, focusY: 0.15, rotY: 3.2, rotX: 0.06, scale: 0.95, glow: 0.6, spread: 1.45, ringSpeed: 0.3, accent: "#EAD08F", rim: "#9FD0BC" },
  { camX: 1.2, camY: 3.9, camZ: 5.8, focusY: 0.2, rotY: 4.15, rotX: 0.24, scale: 0.9, glow: 0.52, spread: 1.3, ringSpeed: 0.26, accent: "#F0D9A0", rim: "#8AB8A8" },
  { camX: 0, camY: 2.0, camZ: 5.6, focusY: 0.1, rotY: 5.2, rotX: 0.02, scale: 1.0, glow: 0.95, spread: 1.6, ringSpeed: 0.36, accent: "#F5DFA6", rim: "#B4E0CC" },
];

function splitWords(element: HTMLElement) {
  const text = element.textContent ?? "";
  element.textContent = "";
  for (const part of text.split(/(\s+)/)) {
    if (!part.trim()) {
      element.appendChild(document.createTextNode(" "));
      continue;
    }
    const span = document.createElement("span");
    span.className = "xp-word";
    span.textContent = part;
    element.appendChild(span);
  }
  return Array.from(element.querySelectorAll<HTMLElement>(".xp-word"));
}

export function LandingExperience({ signedIn, siteName, courseCount, lessonCount, courses, chapters, steps, faq }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<{ quality: "low" | "high" } | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    const boot = () => {
      if (cancelled) return;
      setStage({ quality: window.matchMedia("(max-width: 860px)").matches ? "low" : "high" });
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(boot, { timeout: 1400 })
      : window.setTimeout(boot, 400);

    return () => {
      cancelled = true;
      if (typeof idle === "number") {
        if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
        window.clearTimeout(idle);
      }
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      root.dataset.motion = "reduced";
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    resetScene();

    const finePointer = window.matchMedia("(pointer: fine)").matches && window.innerWidth > 860;
    if (finePointer) root.classList.add("xp-has-cursor");

    const lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    const onTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const teardown: Array<() => void> = [];

    const ctx = gsap.context(() => {
      // 1. Titre du héros animé mot par mot.
      const heroTitle = root.querySelector<HTMLElement>(".xp-hero-title");
      if (heroTitle) {
        const words = splitWords(heroTitle);
        gsap.from(words, { yPercent: 115, opacity: 0, duration: 1.15, ease: "power4.out", stagger: 0.055, delay: 0.1 });
        gsap.from(root.querySelectorAll(".xp-hero-reveal"), { y: 26, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.09, delay: 0.35 });
      }

      // 2. Héros épinglé : 400vh de scroll pilotent la caméra (scrub doux).
      const hero = root.querySelector<HTMLElement>(".xp-hero");
      const pin = root.querySelector<HTMLElement>(".xp-hero-pin");
      const heroCopy = root.querySelector<HTMLElement>(".xp-hero-copy");
      const hint = root.querySelector<HTMLElement>(".xp-scroll-hint");

      if (hero && pin && heroCopy) {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
            pin,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        timeline
          .to(sceneState.target, { camZ: 6.1, camY: 2.1, rotY: 1.1, scale: 0.96, glow: 0.45, spread: 1.12, duration: 1, ease: "none" }, 0)
          .to(sceneState.target, { camX: 2.4, camY: 1.75, camZ: 5.6, rotX: 0.08, rotY: 2.3, glow: 0.8, duration: 1, ease: "none" }, 1)
          // Le texte glisse dès le premier cran de molette, puis s'efface en fin d'épinglage.
          .to(heroCopy, { y: -30, duration: 2, ease: "none" }, 0)
          .to(heroCopy, { y: -120, opacity: 0, duration: 0.4, ease: "none" }, 1.5);
        if (hint) timeline.to(hint, { opacity: 0, duration: 0.2 }, 0.2);
      }

      // 2 bis. Rail de progression : le défilement se voit dès le premier pixel.
      const progress = root.querySelector<HTMLElement>(".xp-progress");
      if (progress) {
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => progress.style.setProperty("--xp-p", self.progress.toFixed(4)),
        });
      }

      // 3. Chapitres : chaque bloc change l'état de la scène.
      root.querySelectorAll<HTMLElement>(".xp-chapter").forEach((chapter, index) => {
        const scene = CHAPTER_SCENES[index] ?? CHAPTER_SCENES[CHAPTER_SCENES.length - 1];
        ScrollTrigger.create({
          trigger: chapter,
          start: "top 62%",
          end: "bottom 38%",
          onToggle: (self) => {
            if (self.isActive) gsap.to(sceneState.target, { ...scene, duration: 1.3, ease: "power2.out", overwrite: "auto" });
          },
        });

        const title = chapter.querySelector<HTMLElement>(".xp-chapter-title");
        if (title) {
          const words = splitWords(title);
          gsap.from(words, {
            yPercent: 110,
            opacity: 0,
            duration: 0.95,
            ease: "power3.out",
            stagger: 0.04,
            scrollTrigger: { trigger: chapter, start: "top 78%" },
          });
        }
      });

      // 3 bis. Les sections de contenu calment la scène pour la lecture.
      const sectionScenes: Array<[selector: string, scene: Partial<SceneTarget>]> = [
        ["#methode", { camX: -1.5, camY: 2.2, camZ: 8.8, focusY: 0, rotY: 5.8, rotX: 0.08, scale: 0.72, glow: 0.3, spread: 1.05, ringSpeed: 0.18 }],
        ["#cours", { camX: 2, camY: 1.9, camZ: 9.6, focusY: 0, rotY: 6.6, rotX: -0.06, scale: 0.66, glow: 0.24, spread: 1.1, ringSpeed: 0.15 }],
        ["#faq", { camX: 0.4, camY: 2.5, camZ: 10.4, focusY: 0, rotY: 7.4, rotX: 0.04, scale: 0.6, glow: 0.18, spread: 1.15, ringSpeed: 0.12 }],
      ];
      sectionScenes.forEach(([selector, scene]) => {
        const element = root.querySelector<HTMLElement>(selector);
        if (!element) return;
        ScrollTrigger.create({
          trigger: element,
          start: "top 72%",
          end: "bottom 40%",
          onToggle: (self) => {
            if (self.isActive) gsap.to(sceneState.target, { ...scene, duration: 1.4, ease: "power2.out", overwrite: "auto" });
          },
        });
      });

      // 4. Apparitions génériques sur toutes les sections.
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.from(element, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 88%" },
        });
      });

      // 5. Curseur personnalisé + parallaxe souris.
      const cursor = root.querySelector<HTMLElement>(".xp-cursor");
      if (cursor && finePointer) {
        const moveX = gsap.quickTo(cursor, "x", { duration: 0.33, ease: "power3" });
        const moveY = gsap.quickTo(cursor, "y", { duration: 0.33, ease: "power3" });
        const onMove = (event: PointerEvent) => {
          moveX(event.clientX);
          moveY(event.clientY);
          sceneState.pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
          sceneState.pointer.y = (event.clientY / window.innerHeight - 0.5) * -2;
        };
        const onOver = (event: PointerEvent) => {
          const interactive = (event.target as HTMLElement | null)?.closest("a, button, summary, [data-magnetic]");
          gsap.to(cursor, { scale: interactive ? 2.1 : 1, opacity: interactive ? 0.95 : 0.55, duration: 0.28, overwrite: true });
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerover", onOver, { passive: true });
        teardown.push(() => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerover", onOver);
        });
      }

      // 6. Boutons magnétiques.
      root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((element) => {
        const moveX = gsap.quickTo(element, "x", { duration: 0.4, ease: "power3" });
        const moveY = gsap.quickTo(element, "y", { duration: 0.4, ease: "power3" });
        const onMove = (event: PointerEvent) => {
          const rect = element.getBoundingClientRect();
          moveX((event.clientX - rect.left - rect.width / 2) * 0.22);
          moveY((event.clientY - rect.top - rect.height / 2) * 0.26);
        };
        const onLeave = () => {
          moveX(0);
          moveY(0);
        };
        element.addEventListener("pointermove", onMove);
        element.addEventListener("pointerleave", onLeave);
        teardown.push(() => {
          element.removeEventListener("pointermove", onMove);
          element.removeEventListener("pointerleave", onLeave);
        });
      });

      // 7. Ancres internes : on délègue à Lenis pour un défilement continu.
      root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
        const onClick = (event: MouseEvent) => {
          const target = document.getElementById((anchor.getAttribute("href") ?? "").slice(1));
          if (!target) return;
          event.preventDefault();
          lenis.scrollTo(target, { offset: -74, duration: 1.15 });
          target.focus({ preventScroll: true });
        };
        anchor.addEventListener("click", onClick);
        teardown.push(() => anchor.removeEventListener("click", onClick));
      });

      ScrollTrigger.refresh();
    }, root);

    teardown.push(() => ctx.revert());

    return () => {
      for (const cleanup of teardown) cleanup();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      root.classList.remove("xp-has-cursor");
      resetScene();
    };
  }, []);

  return (
    <div className="xp" ref={rootRef}>
      <a className="skip-link xp-skip" href="#contenu">Aller au contenu</a>

      <div className="xp-stage" aria-hidden="true">
        <div className="xp-stage-glow" />
        {stage ? <HeroScene quality={stage.quality} /> : null}
      </div>
      <div className="xp-grain" aria-hidden="true" />
      <div className="xp-vignette" aria-hidden="true" />
      <div className="xp-cursor" aria-hidden="true" />
      <div className="xp-progress" aria-hidden="true"><span className="xp-progress-fill" /></div>

      <header className="xp-header">
        <div className="xp-header-inner">
          <Link href="/" className="xp-logo" aria-label={`${siteName}, accueil`}>
            <span className="xp-logo-mark" aria-hidden="true">P</span>
            <span>{siteName}</span>
          </Link>
          <nav className="xp-nav" aria-label="Navigation principale">
            <Link href="/app">Le royaume</Link>
            <Link href="/app/map">La carte</Link>
            <Link href="/app/arena">L’arène</Link>
            <Link href="/app/certifications">Certificats</Link>
            <Link href="/app/profile">Profil</Link>
          </nav>
          <Link href={signedIn ? "/app/map" : "/connexion"} className="xp-cta xp-cta-small" data-magnetic>{signedIn ? "Ouvrir ma carte" : "Se connecter"}</Link>
        </div>
      </header>

      <main id="contenu" tabIndex={-1}>
        <section className="xp-hero" aria-labelledby="xp-title">
          <div className="xp-hero-pin">
            <div className="xp-hero-copy">
              <p className="xp-kicker xp-hero-reveal">{courseCount} parcours · {lessonCount} leçons · à ton rythme</p>
              <h1 id="xp-title" className="xp-hero-title">Apprends l’IA en pratiquant.</h1>
              <p className="xp-hero-lede xp-hero-reveal">
                Pars des bases, lis une leçon, réponds au QCM et avance sur la carte à mesure que tu progresses.
              </p>
              <div className="xp-hero-actions xp-hero-reveal">
                <Link href={signedIn ? "/app/map" : "/inscription"} className="xp-cta" data-magnetic>{signedIn ? "Reprendre ma progression" : "Créer mon compte"}</Link>
                <a href="#chapitres" className="xp-ghost">Voir les chapitres</a>
              </div>
            </div>
            <p className="xp-scroll-hint" aria-hidden="true"><span />Défile pour traverser la scène</p>
          </div>
        </section>

        <section id="chapitres" className="xp-chapters" aria-label="Le parcours raconté en chapitres" tabIndex={-1}>
          {chapters.map((chapter) => (
            <article className="xp-chapter" key={chapter.number}>
              <div className="xp-chapter-body">
                <p className="xp-chapter-index" data-reveal><span>{chapter.number}</span>{chapter.kicker}</p>
                <h2 className="xp-chapter-title">{chapter.title}</h2>
                <p className="xp-chapter-text" data-reveal>{chapter.text}</p>
                {chapter.points ? (
                  <ul className="xp-chapter-points" data-reveal>
                    {chapter.points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                ) : null}
              </div>
            </article>
          ))}
        </section>

        <section id="methode" className="xp-section xp-method" aria-labelledby="xp-method-title" tabIndex={-1}>
          <p className="xp-kicker" data-reveal>La méthode</p>
          <h2 id="xp-method-title" className="xp-section-title" data-reveal>Fais trois choses à chaque leçon.</h2>
          <ol className="xp-steps">
            {steps.map((step, index) => (
              <li className="xp-step" key={step.title} data-reveal>
                <span className="xp-step-number">{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="cours" className="xp-section xp-courses" aria-labelledby="xp-courses-title" tabIndex={-1}>
          <div className="xp-courses-head">
            <div>
              <p className="xp-kicker" data-reveal>Les parcours</p>
              <h2 id="xp-courses-title" className="xp-section-title" data-reveal>{courses.length === 1 ? `Commence par ${courses[0].title}.` : `Choisis parmi ${courseCount} parcours.`}</h2>
            </div>
            <Link href={signedIn ? "/app/map" : "/connexion"} className="xp-ghost" data-reveal>Ouvre la carte →</Link>
          </div>
          <div className="xp-course-grid">
            {courses.map((course, index) => (
              <article className="xp-course" key={course.slug} data-reveal>
                <span className="xp-course-number">{String(index + 1).padStart(2, "0")}</span>
                <h3>{course.title}</h3>
                <p>{course.description}</p>
                <p className="xp-course-meta">{course.lessons === 1 ? "1 leçon" : `${course.lessons} leçons`} · QCM de 3 questions</p>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" className="xp-section xp-faq" aria-labelledby="xp-faq-title" tabIndex={-1}>
          <div>
            <p className="xp-kicker" data-reveal>Questions fréquentes</p>
            <h2 id="xp-faq-title" className="xp-section-title" data-reveal>Garde ces réponses sous la main.</h2>
          </div>
          <div className="xp-faq-list" data-reveal>
            {faq.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="xp-final" aria-labelledby="xp-final-title">
          <div className="xp-final-card">
            <p className="xp-kicker" data-reveal>PromptQuest · IAMODE</p>
            <h2 id="xp-final-title" className="xp-final-title" data-reveal>Commence ta première leçon.</h2>
            <p className="xp-final-text" data-reveal>Ouvre la carte et lance-toi : la première leçon prend une dizaine de minutes.</p>
            <Link href={signedIn ? "/app/map" : "/inscription"} className="xp-cta xp-cta-large" data-magnetic data-reveal>{signedIn ? "Reprendre la carte" : "Créer mon compte"}</Link>
          </div>
        </section>
      </main>

      <footer className="xp-footer">
        <Link href="/" className="xp-logo"><span className="xp-logo-mark" aria-hidden="true">P</span><span>{siteName}</span></Link>
        <nav aria-label="Compte">
          <Link href={signedIn ? "/app/map" : "/connexion"}>{signedIn ? "Ma carte" : "Se connecter"}</Link>
          <Link href={signedIn ? "/app/profile" : "/inscription"}>{signedIn ? "Mon profil" : "Créer un compte"}</Link>
          {signedIn ? <Link href="/deconnexion">Se déconnecter</Link> : null}
        </nav>
      </footer>
    </div>
  );
}
