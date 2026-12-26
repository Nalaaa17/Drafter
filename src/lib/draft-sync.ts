import type { DraftMode, GameType } from "./draftOrder";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";
import { deleteRoomAssetsFolder } from "./supabaseStorage";

export type SyncMode = "realtime" | "offline";
export type ConnectionStatus =
  | "connected"
  | "reconnecting"
  | "offline"
  | "unconfigured";

export interface DraftSessionState {
  room_code: string;
  game_type: GameType;
  draft_mode: DraftMode;
  sync_mode?: SyncMode;
  blue_team_name: string;
  red_team_name: string;
  blue_score: number;
  red_score: number;
  bestOf: 3 | 5;
  tournamentName: string;
  matchStage: string;
  tournamentLogo: string;
  blueTeamLogo: string;
  redTeamLogo: string;
  sponsorLogo1: string;
  sponsorLogo2: string;
  showMinimapFrame: boolean;
  hudGapHeight: number;
  nocamRibbonWidth: number;
  draftUseCustomDesign: boolean;
  draftCustomDesignUrl: string;
  draftHideDefaultFrame: boolean;
  nocamUseCustomDesign: boolean;
  nocamCustomDesignUrl: string;
  nocamHideDefaultFrame: boolean;
  ingameUseCustomDesign: boolean;
  ingameCustomDesignUrl: string;
  ingameHideDefaultFrame: boolean;
  customDataOffsetY: number;
  customDataScale: number;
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

const STORAGE_PREFIX = "drafter:";
const LOCAL_MAX_AGE_MS = 72 * 60 * 60 * 1000;
const debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
let hasRunRemoteCleanup = false;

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
    bestOf: 5,
    tournamentName: "",
    matchStage: "",
    tournamentLogo: "",
    blueTeamLogo: "",
    redTeamLogo: "",
    sponsorLogo1: "",
    sponsorLogo2: "",
    showMinimapFrame: true,
    hudGapHeight: 38,
    nocamRibbonWidth: 660,
    draftUseCustomDesign: false,
    draftCustomDesignUrl: "",
    draftHideDefaultFrame: true,
    nocamUseCustomDesign: false,
    nocamCustomDesignUrl: "",
    nocamHideDefaultFrame: true,
    ingameUseCustomDesign: false,
    ingameCustomDesignUrl: "",
    ingameHideDefaultFrame: true,
    customDataOffsetY: 0,
    customDataScale: 1,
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
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${state.room_code}`,
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalSession(roomCode: string): DraftSessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${roomCode}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DraftSessionState>;
    const defaults = createInitialSession(
      roomCode,
      parsed.game_type === "hok" ? "hok" : "mlbb",
      parsed.draft_mode === "ranked" ? "ranked" : "tournament"
    );
    return { ...defaults, ...parsed };
  } catch {
    return null;
  }
}

export function listRecentLocalSessions(limit = 5): DraftSessionState[] {
  if (typeof window === "undefined") return [];
  const items: DraftSessionState[] = [];
  const staleKeys: string[] = [];
  const now = Date.now();
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue;
      if (key === "drafter:team-presets") continue;
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as DraftSessionState;
      if (parsed && typeof parsed.room_code === "string") {
        const updatedMs = new Date(parsed.updated_at || 0).getTime();
        if (updatedMs > 0 && now - updatedMs > LOCAL_MAX_AGE_MS) {
          staleKeys.push(key);
        } else {
          items.push(parsed);
        }
      }
    }
    for (const staleKey of staleKeys) {
      window.localStorage.removeItem(staleKey);
    }
  } catch {
    return [];
  }
  return items
    .sort(
      (a, b) =>
        new Date(b.updated_at || 0).getTime() -
        new Date(a.updated_at || 0).getTime()
    )
    .slice(0, limit);
}

export function removeLocalSession(roomCode: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(`${STORAGE_PREFIX}${roomCode}`);
  } catch {
    // Ignore storage errors
  }
}

function normalizeRemoteRow(
  row: Record<string, unknown>,
  roomCodeFallback: string
): DraftSessionState {
  // Support both `{ room_id, state: {...}, updated_at }` and flat columns
  const rawState =
    row.state && typeof row.state === "object"
      ? (row.state as Partial<DraftSessionState>)
      : (row as Partial<DraftSessionState>);

  const roomCode = String(
    row.room_id ?? rawState.room_code ?? roomCodeFallback
  );
  const defaults = createInitialSession(
    roomCode,
    rawState.game_type === "hok" ? "hok" : "mlbb",
    rawState.draft_mode === "ranked" ? "ranked" : "tournament"
  );

  const merged: DraftSessionState = {
    ...defaults,
    ...rawState,
    room_code: roomCode,
    bans: {
      blue: Array.isArray(rawState.bans?.blue) ? rawState.bans.blue : [],
      red: Array.isArray(rawState.bans?.red) ? rawState.bans.red : [],
    },
    picks: {
      blue: Array.isArray(rawState.picks?.blue) ? rawState.picks.blue : [],
      red: Array.isArray(rawState.picks?.red) ? rawState.picks.red : [],
    },
    updated_at: String(
      row.updated_at ?? rawState.updated_at ?? new Date().toISOString()
    ),
  };

  if (!merged.is_paused && merged.timer_end_at) {
    merged.remaining_seconds = Math.max(
      0,
      Math.ceil((new Date(merged.timer_end_at).getTime() - Date.now()) / 1000)
    );
  }

  return merged;
}

export function broadcastLocalSession(state: DraftSessionState) {
  saveLocalSession(state);
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }
  const channel = new BroadcastChannel(`drafter-room:${state.room_code}`);
  channel.postMessage(state);
  channel.close();
}

export async function fetchSessionState(
  roomId: string,
  syncMode: SyncMode
): Promise<DraftSessionState | null> {
  if (syncMode === "realtime" && isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("draft_sessions")
        .select("*")
        .eq("room_id", roomId)
        .maybeSingle();

      if (!error && data) {
        const normalized = normalizeRemoteRow(
          data as Record<string, unknown>,
          roomId
        );
        saveLocalSession(normalized);
        return normalized;
      }
    }
  }
  return loadLocalSession(roomId);
}

export async function cleanupExpiredRooms(
  maxAgeHours = 48
): Promise<number> {
  if (hasRunRemoteCleanup || !isSupabaseConfigured()) return 0;
  hasRunRemoteCleanup = true;

  const supabase = getSupabaseClient();
  if (!supabase) return 0;

  try {
    const cutoffIso = new Date(
      Date.now() - maxAgeHours * 60 * 60 * 1000
    ).toISOString();

    const { data, error } = await supabase
      .from("draft_sessions")
      .select("room_id")
      .lt("updated_at", cutoffIso)
      .limit(10);

    if (error || !data || data.length === 0) return 0;

    let deletedCount = 0;
    for (const row of data) {
      const roomId = String((row as { room_id?: unknown }).room_id ?? "");
      if (!roomId) continue;
      await deleteRoomAssetsFolder(roomId);
      const { error: delError } = await supabase
        .from("draft_sessions")
        .delete()
        .eq("room_id", roomId);
      if (!delError) {
        removeLocalSession(roomId);
        deletedCount += 1;
      }
    }
    return deletedCount;
  } catch {
    return 0;
  }
}

export async function loadOrCreateDraftRoom(
  roomId: string,
  gameType: GameType,
  draftMode: DraftMode,
  syncMode: SyncMode
): Promise<DraftSessionState> {
  if (syncMode === "realtime") {
    void cleanupExpiredRooms(48);
  }

  const existing = await fetchSessionState(roomId, syncMode);
  if (existing) {
    return existing;
  }

  const initial = createInitialSession(roomId, gameType, draftMode);
  await publishSession(initial, syncMode);
  return initial;
}

async function upsertRemoteSession(
  state: DraftSessionState
): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      error: "Supabase belum dikonfigurasi (.env.local)",
    };
  }

  const { error } = await supabase.from("draft_sessions").upsert(
    {
      room_id: state.room_code,
      state,
      updated_at: state.updated_at,
    },
    { onConflict: "room_id" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function publishSession(
  state: DraftSessionState,
  syncMode: SyncMode
): Promise<{ ok: boolean; error?: string }> {
  const existingTimer = debounceTimers.get(state.room_code);
  if (existingTimer) {
    clearTimeout(existingTimer);
    debounceTimers.delete(state.room_code);
  }

  const withSync: DraftSessionState = { ...state, sync_mode: syncMode };
  broadcastLocalSession(withSync);

  if (syncMode === "realtime") {
    return upsertRemoteSession(withSync);
  }

  return { ok: true };
}

/**
 * Saves room state immediately to localStorage + BroadcastChannel, and debounces
 * remote Supabase writes lightly when `immediate` is false (e.g. text typing).
 */
export function saveDraftRoomState(
  state: DraftSessionState,
  syncMode: SyncMode,
  options?: { immediate?: boolean }
) {
  const withSync: DraftSessionState = { ...state, sync_mode: syncMode };
  broadcastLocalSession(withSync);

  if (syncMode !== "realtime" || !isSupabaseConfigured()) {
    return;
  }

  const key = withSync.room_code;
  const existingTimer = debounceTimers.get(key);
  if (existingTimer) {
    clearTimeout(existingTimer);
    debounceTimers.delete(key);
  }

  if (options?.immediate) {
    void upsertRemoteSession(withSync);
    return;
  }

  const timer = setTimeout(() => {
    debounceTimers.delete(key);
    void upsertRemoteSession(withSync);
  }, 180);
  debounceTimers.set(key, timer);
}

export function subscribeSession(
  roomId: string,
  syncMode: SyncMode,
  onUpdate: (state: DraftSessionState) => void,
  onStatusChange?: (status: ConnectionStatus) => void
): () => void {
  const cleanups: (() => void)[] = [];

  if (typeof window !== "undefined" && typeof BroadcastChannel !== "undefined") {
    const bc = new BroadcastChannel(`drafter-room:${roomId}`);
    bc.onmessage = (event: MessageEvent<DraftSessionState>) => {
      if (event.data && event.data.room_code === roomId) {
        onUpdate(event.data);
      }
    };
    cleanups.push(() => bc.close());
  }

  if (syncMode !== "realtime") {
    onStatusChange?.("offline");
    return () => cleanups.forEach((fn) => fn());
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    onStatusChange?.("unconfigured");
    return () => cleanups.forEach((fn) => fn());
  }

  onStatusChange?.("reconnecting");

  const channel = supabase
    .channel(`room:${roomId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "draft_sessions",
        filter: `room_id=eq.${roomId}`,
      },
      (payload) => {
        if (payload.new && typeof payload.new === "object") {
          const normalized = normalizeRemoteRow(
            payload.new as Record<string, unknown>,
            roomId
          );
          saveLocalSession(normalized);
          onUpdate(normalized);
        }
      }
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
        onStatusChange?.("connected");
      } else if (
        status === "CHANNEL_ERROR" ||
        status === "TIMED_OUT" ||
        status === "CLOSED"
      ) {
        onStatusChange?.("reconnecting");
      }
    });

  cleanups.push(() => {
    void supabase.removeChannel(channel);
  });

  return () => cleanups.forEach((fn) => fn());
}

export async function deleteDraftRoom(
  roomId: string,
  syncMode: SyncMode
): Promise<{ ok: boolean; error?: string }> {
  const pending = debounceTimers.get(roomId);
  if (pending) {
    clearTimeout(pending);
    debounceTimers.delete(roomId);
  }

  removeLocalSession(roomId);

  if (syncMode === "realtime" && isSupabaseConfigured()) {
    await deleteRoomAssetsFolder(roomId);
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase
        .from("draft_sessions")
        .delete()
        .eq("room_id", roomId);

      if (error) {
        return { ok: false, error: error.message };
      }
    }
  }

  return { ok: true };
}
