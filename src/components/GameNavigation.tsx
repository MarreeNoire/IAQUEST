import Link from "next/link";

const entries = [
  { label: "Citadelle", href: "/app", kind: "castle" },
  { label: "Campagne", href: "/app/map", kind: "map" },
  { label: "Arène", href: "/app/arena", kind: "arena" },
  { label: "Certificats", href: "/app/certifications", kind: "certificate" },
  { label: "Profil", href: "/app/profile", kind: "shield" }
];

function GameMark({ kind }: { kind: string }) {
  if (kind === "castle") return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 27V14l12-9 12 9v13H4Z" fill="none" stroke="currentColor" strokeWidth="2.5"/><path d="M12 27v-9h8v9M3 8h7v7H3m16-7h7v7h-7" fill="none" stroke="currentColor" strokeWidth="2.5"/></svg>;
  if (kind === "map") return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="m4 7 8-3 9 3 7-3v21l-7 3-9-3-8 3zM12 4v21m9-18v21" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/><path d="m15 13 3-3 3 3-3 3z" fill="currentColor"/></svg>;
  if (kind === "arena") return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="m5 26 16-16m-5 0 5-5 7 7-5 5M27 26 11 10m5 0-5-5-7 7 5 5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square"/><path d="M3 27h26" stroke="currentColor" strokeWidth="2.5"/></svg>;
  if (kind === "certificate") return <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2.5"/><path d="m11 18-2 11 7-4 7 4-2-11" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/><path d="m16 8 1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4Z" fill="currentColor"/></svg>;
  return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 27 7v9c0 7-5 11-11 14C10 27 5 23 5 16V7z" fill="none" stroke="currentColor" strokeWidth="2.5"/><circle cx="16" cy="12" r="3" fill="currentColor"/><path d="M10 22c1-4 3-6 6-6s5 2 6 6" fill="none" stroke="currentColor" strokeWidth="2.5"/></svg>;
}

export function GameNavigation({ current }: { current: string }) {
  return <nav className="game-bottom-nav" aria-label="Navigation du royaume">{entries.map(entry => <Link href={entry.href} key={entry.href} className={current === entry.kind ? "nav-current" : ""} aria-current={current === entry.kind ? "page" : undefined}><GameMark kind={entry.kind}/><span>{entry.label}</span></Link>)}</nav>;
}
