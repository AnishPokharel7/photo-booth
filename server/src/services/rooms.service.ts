import { getSupabaseAdmin } from "../config/supabase";
import { randomBytes, createHash } from "crypto";

export interface Room {
  id: string;
  couple_id: string | null;
  created_by_user_id: string | null;
  invite_token_hash: string;
  status: "waiting" | "active" | "completed" | "closed" | "expired";
  expires_at: string;
  created_at: string;
  closed_at: string | null;
}

export interface RoomParticipant {
  id: string;
  room_id: string;
  user_id: string | null;
  guest_session_id: string | null;
  display_name: string;
  joined_at: string;
  left_at: string | null;
  last_seen_at: string;
}

export interface CreateRoomInput {
  mode: "guest" | "registered";
  displayName: string;
  coupleId?: string;
  userId?: string;
}

export async function createRoom(input: CreateRoomInput): Promise<{ room: Room; token: string; participant: RoomParticipant }> {
  const admin = getSupabaseAdmin() as any;
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const now = Date.now();
  const expiresAt = new Date(now + 24 * 60 * 60 * 1000).toISOString();

  const room = {
    couple_id: input.coupleId || null,
    created_by_user_id: input.userId || null,
    invite_token_hash: tokenHash,
    status: "waiting" as const,
    expires_at: expiresAt,
    created_at: new Date(now).toISOString(),
  };

  const { data: roomData, error: roomError } = await admin
    .from("rooms")
    .insert(room)
    .select()
    .single();

  if (roomError) throw roomError;

  const guestSessionId = input.mode === "guest" ? randomBytes(16).toString("base64url") : null;
  const participant = {
    room_id: roomData.id,
    user_id: input.userId || null,
    guest_session_id: guestSessionId,
    display_name: input.displayName,
    joined_at: new Date(now).toISOString(),
    last_seen_at: new Date(now).toISOString(),
  };

  const { data: participantData, error: participantError } = await admin
    .from("room_participants")
    .insert(participant)
    .select()
    .single();

  if (participantError) {
    await admin.from("rooms").delete().eq("id", roomData.id);
    throw participantError;
  }

  return {
    room: { id: roomData.id, ...room, closed_at: null },
    token,
    participant: participantData as RoomParticipant,
  };
}

export async function getRoom(roomId: string) {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .single();

  if (error) return null;

  const room = data as Room;
  if (room && room.status !== "expired" && new Date(room.expires_at).getTime() <= Date.now()) {
    await updateRoomStatus(roomId, "expired");
    return { ...room, status: "expired" };
  }

  return room;
}

export async function getRoomWithParticipants(roomId: string) {
  const admin = getSupabaseAdmin() as any;
  const { data: room, error: roomError } = await admin
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .single();

  if (roomError) return null;

  const { data: participants, error: participantsError } = await admin
    .from("room_participants")
    .select("*")
    .eq("room_id", roomId)
    .order("joined_at", { ascending: true });

  if (participantsError) return null;

  return { room: room as Room, participants: (participants || []) as RoomParticipant[] };
}

export async function findRoomByToken(token: string) {
  const admin = getSupabaseAdmin() as any;
  const tokenHash = createHash("sha256").update(token).digest("hex");

  const { data: room, error: roomError } = await admin
    .from("rooms")
    .select("*")
    .eq("invite_token_hash", tokenHash)
    .single();

  if (roomError || !room) return null;

  if (room.status === "expired" || new Date(room.expires_at).getTime() <= Date.now()) {
    if (room.status !== "expired") {
      await admin.from("rooms").update({ status: "expired" }).eq("id", room.id);
    }
    return null;
  }

  const { data: participants, error: participantsError } = await admin
    .from("room_participants")
    .select("*")
    .eq("room_id", room.id)
    .order("joined_at", { ascending: true });

  if (participantsError) return null;

  return { room: room as Room, participants: (participants || []) as RoomParticipant[] };
}

export async function joinRoom(roomId: string, token: string, displayName: string, userId?: string) {
  const admin = getSupabaseAdmin() as any;
  const tokenHash = createHash("sha256").update(token).digest("hex");

  const { data: room, error: roomError } = await admin
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .single();

  if (roomError || !room) throw new Error("Invalid invitation");
  if (room.invite_token_hash !== tokenHash) throw new Error("Invalid invitation");
  if (room.status === "expired" || new Date(room.expires_at).getTime() <= Date.now()) {
    await admin.from("rooms").update({ status: "expired" }).eq("id", roomId);
    throw new Error("Invitation expired");
  }
  if (room.status !== "waiting" && room.status !== "active") {
    throw new Error("Room is not available");
  }

  const { data: participants, error: participantsError } = await admin
    .from("room_participants")
    .select("*")
    .eq("room_id", roomId)
    .is("left_at", null);

  if (participantsError) throw participantsError;
  if ((participants?.length || 0) >= 2) {
    throw new Error("Booth is full");
  }

  if (userId) {
    const existing = participants?.find((p: RoomParticipant) => p.user_id === userId);
    if (existing) {
      return { participant: existing as RoomParticipant, room: room as Room };
    }
  }

  const now = Date.now();

  const participant = {
    room_id: roomId,
    user_id: userId || null,
    guest_session_id: userId ? null : randomBytes(16).toString("base64url"),
    display_name: displayName,
    joined_at: new Date(now).toISOString(),
    last_seen_at: new Date(now).toISOString(),
  };

  const { data: participantData, error: participantError } = await admin
    .from("room_participants")
    .insert(participant)
    .select()
    .single();

  if (participantError) throw participantError;

  await admin
    .from("rooms")
    .update({ status: "active", updated_at: new Date().toISOString() })
    .eq("id", roomId);

  return { participant: participantData as RoomParticipant, room: room as Room };
}

export async function leaveRoom(roomId: string, userId?: string, guestSessionId?: string) {
  const admin = getSupabaseAdmin() as any;
  let query = admin
    .from("room_participants")
    .update({ left_at: new Date().toISOString() })
    .eq("room_id", roomId);

  if (userId) {
    query = query.eq("user_id", userId);
  } else if (guestSessionId) {
    query = query.eq("guest_session_id", guestSessionId);
  } else {
    throw new Error("Either userId or guestSessionId required");
  }

  const { error } = await query;
  if (error) throw error;

  const { data: activeParticipants } = await admin
    .from("room_participants")
    .select("id")
    .eq("room_id", roomId)
    .is("left_at", null);

  if (!activeParticipants || activeParticipants.length === 0) {
    await admin
      .from("rooms")
      .update({ status: "closed", closed_at: new Date().toISOString() })
      .eq("id", roomId);
  }
}

export async function updateRoomStatus(roomId: string, status: "waiting" | "active" | "completed" | "closed" | "expired") {
  const admin = getSupabaseAdmin() as any;
  await admin
    .from("rooms")
    .update({ status, closed_at: status === "closed" ? new Date().toISOString() : null })
    .eq("id", roomId);
}

export async function updateParticipantLastSeen(participantId: string) {
  const admin = getSupabaseAdmin() as any;
  await admin
    .from("room_participants")
    .update({ last_seen_at: new Date().toISOString() })
    .eq("id", participantId);
}

export async function getRoomParticipants(roomId: string) {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("room_participants")
    .select("*")
    .eq("room_id", roomId)
    .order("joined_at", { ascending: true });

  if (error) return [];
  return (data || []) as RoomParticipant[];
}