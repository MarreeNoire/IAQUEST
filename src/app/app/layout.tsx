import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { GameProvider } from "@/components/GameProvider";
import { SESSION_COOKIE, getAccount } from "@/lib/server/session";

export default async function GameLayout({ children }: { children: React.ReactNode }) {
  const account = await getAccount((await cookies()).get(SESSION_COOKIE)?.value);
  if (!account) redirect("/connexion");
  return <GameProvider>{children}</GameProvider>;
}
