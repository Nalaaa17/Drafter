import type { DraftMode, GameType } from "./draftOrder";

export interface DraftSessionState {
  room_code: string;
  game_type: GameType;
  draft_mode: DraftMode;
  blue_team_name: string;
  red_team_name: string;
  blue_score: number;
  red_score: number;
  bans: {
    blue: string[];
    red: string[];
  };
  picks: {
    blue: string[];
    red: string[];
  };
  current_phase: number;
  timer_end_at: string | null;
  is_paused: boolean;
  remaining_seconds: number;
  updated_at: string;
}

export function createInitialSession(
  roomCode: string,
  gameType: GameType = "mlbb",
  draftMode: DraftMode = "tournament"
): DraftSessionState {
  return {
    room_code: roomCode,
    game_type: gameType,
    draft_mode: draftMode,
    blue_team_name: "BLUE TEAM",
    red_team_name: "RED TEAM",
    blue_score: 0,
    red_score: 0,
    bans: { blue: [], red: [] },
    picks: { blue: [], red: [] },
    current_phase: 0,
    timer_end_at: null,
    is_paused: true,
    remaining_seconds: 30,
    updated_at: new Date().toISOString(),
  };
}

export function saveLocalSession(state: DraftSessionState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`drafter:${state.room_code}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalSession(roomCode: string): DraftSessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`drafter:${roomCode}`);
    if (!raw) return null;
    return JSON.parse(raw) as DraftSessionState;
  } catch {
    return null;
  }
}

export function broadcastSession(state: DraftSessionState) {
  saveLocalSession(state);
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(`drafter-room:${state.room_code}`);
  channel.postMessage(state);
  channel.close();
}

export function subscribeSession(
  roomCode: string,
  onUpdate: (state: DraftSessionState) => void
): () => void {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return () => {};
  }
  const channel = new BroadcastChannel(`drafter-room:${roomCode}`);
  channel.onmessage = (event: MessageEvent<DraftSessionState>) => {
    if (event.data && event.data.room_code === roomCode) {
      onUpdate(event.data);
    }
  };
  return () => channel.close();
}
