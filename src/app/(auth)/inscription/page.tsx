import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { safeNextPath } from "@/lib/auth-redirect";
import { SESSION_COOKIE, getAccount } from "@/lib/server/session";

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function InscriptionPage({ searchParams }: { searchParams: Props["searchParams"] }) {
  const destination = safeNextPath((await searchParams).next);
  const account = await getAccount((await cookies()).get(SESSION_COOKIE)?.value);
  if (account) redirect(destination);

  return <>
    <p className="auth-kicker">Première visite</p>
    <h1>Créer un compte</h1>
    <p className="auth-lede">Un compte gratuit suffit pour commencer une leçon, gagner des XP et retrouver ta progression sur un autre navigateur.</p>
    <AuthForm mode="register" next={destination} />
    <p className="auth-switch">Déjà un compte ? <Link href={`/connexion?next=${encodeURIComponent(destination)}`}>Se connecter</Link></p>
  </>;
}
