import { GameHUD } from "@/components/GameHUD";
import { GameNavigation } from "@/components/GameNavigation";

export function AppShell({ title, current = "map", intro, hideHeading = false, children }: { title: string; current?: string; intro?: string; hideHeading?: boolean; children: React.ReactNode }) {
  return <main className="game-world"><a className="skip-link" href="#contenu">Aller au contenu</a><GameHUD/><div className="app-content" id="contenu" tabIndex={-1}>{hideHeading ? <h1 className="sr-only">{title}</h1> : <header className="game-page-heading"><div><p className="game-kicker">PromptQuest · IAMODE</p><h1>{title}</h1>{intro && <p>{intro}</p>}</div></header>}{children}</div><GameNavigation current={current}/></main>;
}
