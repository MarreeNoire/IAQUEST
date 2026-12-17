import Link from "next/link";
import { cookies } from "next/headers";
import { LogoutPanel } from "@/components/auth/LogoutPanel";
import { SESSION_COOKIE, getAccount } from "@/lib/server/session";

export default async function DeconnexionPage() {
  const account = await getAccount((await cookies()).get(SESSION_COOKIE)?.value);

  if (!account) {
    return <>
      <p className="auth-kicker">Ton compte</p>
      <h1>Tu es déjà déconnecté</h1>
      <p className="auth-lede">Aucune session n’est ouverte dans ce navigateur. Ta progression reste enregistrée sur ton compte.</p>
      <div className="auth-actions">
        <Link className="game-button game-button-gold" href="/connexion">Se connecter</Link>
        <Link className="auth-secondary" href="/">Retour à l’accueil</Link>
      </div>
    </>;
  }

  return <>
    <p className="auth-kicker">Ton compte</p>
    <h1>Se déconnecter</h1>
    <p className="auth-lede">Tu vas quitter ta session. Ta progression reste enregistrée et tu pourras la retrouver avec ton adresse e-mail et ton mot de passe.</p>
    <LogoutPanel />
    <p className="auth-switch"><Link href="/app">Rester connecté et retourner au royaume</Link></p>
  </>;
}
