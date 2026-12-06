"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const links = [
  { label: "Les cours", href: "#cours" },
  { label: "Comment ça marche", href: "#parcours" },
  { label: "Questions", href: "#faq" }
];

export function LandingMenu() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    firstLink.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  function navigateToSection(href: string) {
    const target = document.getElementById(href.slice(1));
    setOpen(false);
    window.requestAnimationFrame(() => target?.focus({ preventScroll: true }));
  }

  return (
    <div className={`landing-mobile-menu${open ? " is-open" : ""}`}>
      <button
        ref={trigger}
        className="landing-menu-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="landing-menu-panel"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Fermer" : "Menu"}
      </button>
        <div className="landing-menu-panel" id="landing-menu-panel" hidden={!open}>
          <nav aria-label="Navigation mobile">
            {links.map((link, index) => (
              <a
                href={link.href}
                key={link.href}
                ref={index === 0 ? firstLink : undefined}
                onClick={() => navigateToSection(link.href)}
              >
                {link.label}
              </a>
            ))}
            <Link href="/app" onClick={() => setOpen(false)}>Entrer dans le royaume</Link>
          </nav>
        </div>
    </div>
  );
}
