import Link from "next/link";
import { site } from "@/config/site";
import "./auth.css";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="auth-page">
    <div className="auth-backdrop" aria-hidden="true" />
    <main className="auth-shell">
      <Link href="/" className="auth-brand" aria-label={`${site.name}, accueil`}>
        <span className="auth-brand-mark" aria-hidden="true">P</span>
        <span>{site.name}</span>
      </Link>
      <section className="auth-card">{children}</section>
      <p className="auth-footnote">{site.description}</p>
    </main>
  </div>;
}
