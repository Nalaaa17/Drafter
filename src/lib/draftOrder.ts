export type TeamSide = "blue" | "red";
export type DraftAction = "ban" | "pick";
export type GameType = "mlbb" | "hok";
export type DraftMode = "tournament" | "ranked";

export interface DraftStep {
  phase: number;
  team: TeamSide;
  action: DraftAction;
  slotIndex: number;
  label: string;
  durationSec: number;
}

export const TOURNAMENT_ORDER: DraftStep[] = [
  // Ban Phase 1 (6 bans)
  { phase: 0, team: "blue", action: "ban", slotIndex: 0, label: "BLUE BAN 1", durationSec: 30 },
  { phase: 1, team: "red", action: "ban", slotIndex: 0, label: "RED BAN 1", durationSec: 30 },
  { phase: 2, team: "blue", action: "ban", slotIndex: 1, label: "BLUE BAN 2", durationSec: 30 },
  { phase: 3, team: "red", action: "ban", slotIndex: 1, label: "RED BAN 2", durationSec: 30 },
  { phase: 4, team: "blue", action: "ban", slotIndex: 2, label: "BLUE BAN 3", durationSec: 30 },
  { phase: 5, team: "red", action: "ban", slotIndex: 2, label: "RED BAN 3", durationSec: 30 },
  // Pick Phase 1 (6 picks: B1, R1-R2, B2-B3, R3)
  { phase: 6, team: "blue", action: "pick", slotIndex: 0, label: "BLUE PICK 1", durationSec: 35 },
  { phase: 7, team: "red", action: "pick", slotIndex: 0, label: "RED PICK 1", durationSec: 35 },
  { phase: 8, team: "red", action: "pick", slotIndex: 1, label: "RED PICK 2", durationSec: 35 },
  { phase: 9, team: "blue", action: "pick", slotIndex: 1, label: "BLUE PICK 2", durationSec: 35 },
  { phase: 10, team: "blue", action: "pick", slotIndex: 2, label: "BLUE PICK 3", durationSec: 35 },
  { phase: 11, team: "red", action: "pick", slotIndex: 2, label: "RED PICK 3", durationSec: 35 },
  // Ban Phase 2 (4 bans)
  { phase: 12, team: "red", action: "ban", slotIndex: 3, label: "RED BAN 4", durationSec: 30 },
  { phase: 13, team: "blue", action: "ban", slotIndex: 3, label: "BLUE BAN 4", durationSec: 30 },
  { phase: 14, team: "red", action: "ban", slotIndex: 4, label: "RED BAN 5", durationSec: 30 },
  { phase: 15, team: "blue", action: "ban", slotIndex: 4, label: "BLUE BAN 5", durationSec: 30 },
  // Pick Phase 2 (4 picks: R4, B4-B5, R5)
  { phase: 16, team: "red", action: "pick", slotIndex: 3, label: "RED PICK 4", durationSec: 35 },
  { phase: 17, team: "blue", action: "pick", slotIndex: 3, label: "BLUE PICK 4", durationSec: 35 },
  { phase: 18, team: "blue", action: "pick", slotIndex: 4, label: "BLUE PICK 5", durationSec: 35 },
  { phase: 19, team: "red", action: "pick", slotIndex: 4, label: "RED PICK 5", durationSec: 35 },
];

export const RANKED_ORDER: DraftStep[] = [
  { phase: 0, team: "blue", action: "ban", slotIndex: 0, label: "BLUE BAN 1", durationSec: 30 },
  { phase: 1, team: "red", action: "ban", slotIndex: 0, label: "RED BAN 1", durationSec: 30 },
  { phase: 2, team: "blue", action: "ban", slotIndex: 1, label: "BLUE BAN 2", durationSec: 30 },
  { phase: 3, team: "red", action: "ban", slotIndex: 1, label: "RED BAN 2", durationSec: 30 },
  { phase: 4, team: "blue", action: "ban", slotIndex: 2, label: "BLUE BAN 3", durationSec: 30 },
  { phase: 5, team: "red", action: "ban", slotIndex: 2, label: "RED BAN 3", durationSec: 30 },
  { phase: 6, team: "blue", action: "pick", slotIndex: 0, label: "BLUE PICK 1", durationSec: 35 },
  { phase: 7, team: "red", action: "pick", slotIndex: 0, label: "RED PICK 1", durationSec: 35 },
  { phase: 8, team: "red", action: "pick", slotIndex: 1, label: "RED PICK 2", durationSec: 35 },
  { phase: 9, team: "blue", action: "pick", slotIndex: 1, label: "BLUE PICK 2", durationSec: 35 },
  { phase: 10, team: "blue", action: "pick", slotIndex: 2, label: "BLUE PICK 3", durationSec: 35 },
  { phase: 11, team: "red", action: "pick", slotIndex: 2, label: "RED PICK 3", durationSec: 35 },
  { phase: 12, team: "red", action: "pick", slotIndex: 3, label: "RED PICK 4", durationSec: 35 },
  { phase: 13, team: "blue", action: "pick", slotIndex: 3, label: "BLUE PICK 4", durationSec: 35 },
  { phase: 14, team: "blue", action: "pick", slotIndex: 4, label: "BLUE PICK 5", durationSec: 35 },
  { phase: 15, team: "red", action: "pick", slotIndex: 4, label: "RED PICK 5", durationSec: 35 },
];

export function getDraftOrder(mode: DraftMode): DraftStep[] {
  return mode === "tournament" ? TOURNAMENT_ORDER : RANKED_ORDER;
}
