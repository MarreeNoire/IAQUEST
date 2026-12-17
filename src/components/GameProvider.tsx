"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type PlayerSnapshot = {
  id: string; handle: string; xp: number; streak: number; completedLevels: number;
  email: string | null;
  badges: { slug: string; name: string; description: string }[];
  nextLevel: { id: string; title: string } | null;
};
export type MapLevel = { id: string; title: string; courseTitle: string; courseLessonCount: number; order: number; unlocked: boolean; completed: boolean };
export type MapTerritory = { id: string; slug: string; title: string; description: string; outcome: string; lessonCount: number; duration: string | null; levels: MapLevel[] };
type RankedPlayer = { handle: string; xp: number; streak: number };
type GameState = { player: PlayerSnapshot | null; territories: MapTerritory[]; leaderboard: RankedPlayer[]; error: string | null; refresh: () => Promise<void> };

const GameContext = createContext<GameState>({ player: null, territories: [], leaderboard: [], error: null, refresh: async () => {} });
type BootstrapData = { player: PlayerSnapshot | null; territories: MapTerritory[]; leaderboard: RankedPlayer[] };
let bootstrapPromise: Promise<BootstrapData> | null = null;

async function fetchJson(url: string) {
  const response = await fetch(url, { cache: "no-store" });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Le royaume est indisponible.");
  return data;
}

function invalidateBootstrap() {
  bootstrapPromise = null;
}

type SessionData = { player: PlayerSnapshot | null };
type MapData = { territories: MapTerritory[] };
type RankingData = { players: RankedPlayer[] };

async function fetchSnapshot(): Promise<BootstrapData> {
  // The map belongs to the signed-in account, so it must wait for the session
  // round-trip; the public leaderboard can load alongside it.
  const session = await fetchJson("/api/session") as SessionData;
  if (!session.player) return { player: null, territories: [], leaderboard: [] };
  const [map, ranking] = await Promise.all([
    fetchJson("/api/map") as Promise<MapData>,
    fetchJson("/api/leaderboard").catch(() => ({ players: [] })) as Promise<RankingData>,
  ]);
  return { player: session.player, territories: map.territories, leaderboard: ranking.players };
}

function loadBootstrap(): Promise<BootstrapData> {
  if (!bootstrapPromise) {
    bootstrapPromise = fetchSnapshot().catch((error: unknown) => {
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
      invalidateBootstrap();
      const data = await fetchSnapshot();
      setPlayer(data.player);
      setTerritories(data.territories);
      setLeaderboard(data.leaderboard);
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
