import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { safeNextPath } from "@/lib/auth-redirect";
import { SESSION_COOKIE, getAccount } from "@/lib/server/session";

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function ConnexionPage({ searchParams }: Props) {
  const destination = safeNextPath((await searchParams).next);
  const account = await getAccount((await cookies()).get(SESSION_COOKIE)?.value);
  if (account) redirect(destination);

  return <>
    <p className="auth-kicker">Ton compte</p>
    <h1>Se connecter</h1>
    <p className="auth-lede">Retrouve ta progression et reprends ta prochaine leçon. Un compte est nécessaire pour jouer.</p>
    <AuthForm mode="login" next={destination} />
    <p className="auth-switch">Pas encore de compte ? <Link href={`/inscription?next=${encodeURIComponent(destination)}`}>Créer un compte</Link></p>
  </>;
}
