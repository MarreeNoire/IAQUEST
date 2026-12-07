export type DuelOutcome = "host" | "joiner" | "tie";

export const DUEL_XP = { winner: 20, loser: 10, tie: 15 } as const;

export function duelOutcome(hostScore: number, joinerScore: number): DuelOutcome {
  if (hostScore === joinerScore) return "tie";
  return hostScore > joinerScore ? "host" : "joiner";
}

export function duelXp(outcome: DuelOutcome): { host: number; joiner: number } {
  if (outcome === "tie") return { host: DUEL_XP.tie, joiner: DUEL_XP.tie };
  if (outcome === "host") return { host: DUEL_XP.winner, joiner: DUEL_XP.loser };
  return { host: DUEL_XP.loser, joiner: DUEL_XP.winner };
}
