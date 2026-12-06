"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type PlayerSnapshot = {
  id: string; handle: string; xp: number; streak: number; completedLevels: number;
  badges: { slug: string; name: string; description: string }[];
  nextLevel: { id: string; title: string } | null;
};
export type MapLevel = { id: string; title: string; courseTitle: string; courseLessonCount: number; order: number; unlocked: boolean; completed: boolean };
export type MapTerritory = { id: string; slug: string; title: string; description: string; outcome: string; lessonCount: number; duration: string | null; levels: MapLevel[] };
type RankedPlayer = { handle: string; xp: number; streak: number };
type GameState = { player: PlayerSnapshot | null; territories: MapTerritory[]; leaderboard: RankedPlayer[]; error: string | null; refresh: () => Promise<void> };

const GameContext = createContext<GameState>({ player: null, territories: [], leaderboard: [], error: null, refresh: async () => {} });
type BootstrapData = { player: PlayerSnapshot; territories: MapTerritory[]; leaderboard: RankedPlayer[] };
let bootstrapPromise: Promise<BootstrapData> | null = null;

function loadBootstrap(): Promise<BootstrapData> {
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      const sessionResponse = await fetch("/api/session", { cache: "no-store" });
      const session = await sessionResponse.json();
      if (!sessionResponse.ok) throw new Error(session.error ?? "Impossible de récupérer ta progression pour le moment.");
      const mapResponse = await fetch("/api/map", { cache: "no-store" });
      const map = await mapResponse.json();
      if (!mapResponse.ok) throw new Error(map.error ?? "La carte est indisponible.");
      const rankingResponse = await fetch("/api/leaderboard", { cache: "no-store" });
      const ranking = rankingResponse.ok ? await rankingResponse.json() : { players: [] };
      return { player: session.player, territories: map.territories, leaderboard: ranking.players };
    })().catch((error: unknown) => {
      bootstrapPromise = null;
      throw error;
    });
  }
  return bootstrapPromise;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [player, setPlayer] = useState<PlayerSnapshot | null>(null);
  const [territories, setTerritories] = useState<MapTerritory[]>([]);
  const [leaderboard, setLeaderboard] = useState<RankedPlayer[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const sessionResponse = await fetch("/api/session", { cache: "no-store" });
      const session = await sessionResponse.json();
      if (!sessionResponse.ok) throw new Error(session.error ?? "Impossible de récupérer ta progression pour le moment.");
      setPlayer(session.player);
      const mapResponse = await fetch("/api/map", { cache: "no-store" });
      const map = await mapResponse.json();
      if (!mapResponse.ok) throw new Error(map.error ?? "La carte est indisponible.");
      setTerritories(map.territories);
      const rankingResponse = await fetch("/api/leaderboard", { cache: "no-store" });
      if (rankingResponse.ok) setLeaderboard((await rankingResponse.json()).players);
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Connexion au royaume impossible.");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadBootstrap().then((data) => {
      if (cancelled) return;
      setPlayer(data.player);
      setTerritories(data.territories);
      setLeaderboard(data.leaderboard);
      setError(null);
    }).catch((reason: unknown) => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : "Connexion au royaume impossible.");
    });
    return () => { cancelled = true; };
  }, []);
  return <GameContext.Provider value={{ player, territories, leaderboard, error, refresh }}>{children}</GameContext.Provider>;
}

export function useGame() { return useContext(GameContext); }
