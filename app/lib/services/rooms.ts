import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { createInvitationUrl } from "@/lib/url";
import { randomBytes, createHash } from "crypto";

export interface Room {
  id: string;
  couple_id?: string | null;
  created_by_user_id?: string | null;
  invite_token_hash: string;
  status: "waiting" | "active" | "completed" | "closed" | "expired";
  expires_at: string;
  created_at: string;
  closed_at?: string | null;
}

export interface RoomParticipant {
  id: string;
  room_id: string;
  user_id?: string | null;
  guest_session_id?: string | null;
  display_name: string;
  joined_at: string;
  left_at?: string | null;
  last_seen_at: string;
}

export interface CreateRoomInput {
  mode: "guest" | "registered";
  displayName: string;
  coupleId?: string;
  userId?: string;
}

export async function createRoom(input: CreateRoomInput): Promise<{ room: Room; token: string }> {
  const admin = getSupabaseAdmin();
  
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const roomId = randomBytes(16).toString("base64url");
  const now = Date.now();
  const expiresAt = new Date(now + 24 * 60 * 60 * 1000).toISOString();

  const room: Omit<Room, "id"> = {
    couple_id: input.coupleId || null,
    created_by_user_id: input.userId || null,
    invite_token_hash: tokenHash,
    status: "waiting",
    expires_at: expiresAt,
    created_at: new Date(now).toISOString(),
  };

  const { data: roomData, error: roomError } = await admin
    .from("rooms")
    .insert({
      id: roomId,
      ...room,
    })
    .select()
    .single();

  if (roomError) throw roomError;

  const participantId = randomBytes(16).toString("base64url");
  const participant = {
    id: participantId,
    room_id: roomId,
    user_id: input.userId || null,
    guest_session_id: input.mode === "guest" ? randomBytes(16).toString("base64url") : null,
    display_name: input.displayName,
    joined_at: new Date(now).toISOString(),
    last_seen_at: new Date(now).toISOString(),
  };

  const { error: participantError } = await admin
    .from("room_participants")
    .insert(participant);

  if (participantError) {
    // Cleanup room if participant creation fails
    await admin.from("rooms").delete().eq("id", roomId);
    throw participantError;
  }

  const inviteLink = createInvitationUrl(token);

  return {
    room: { id: roomId, ...room },
    token,
  };
}

export async function getRoom(roomId: string): Promise<Room | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .single();

  if (error) return null;
  
  // Check expiry
  if (data && data.status !== "expired" && new Date(data.expires_at).getTime() <= Date.now()) {
    await updateRoomStatus(roomId, "expired");
    return { ...data, status: "expired" };
  }
  
  return data;
}

export async function getRoomWithParticipants(roomId: string): Promise<{ room: Room; participants: RoomParticipant[] } | null> {
  const supabase = await createSupabaseServerClient();
  
  const { data: room, error: roomError } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", roomId)
    .single();

  if (roomError) return null;

  const { data: participants, error: participantsError } = await supabase
    .from("room_participants")
    .select("*")
    .eq("room_id", roomId)
    .order("joined_at", { ascending: true });

  if (participantsError) return null;

  return { room, participants: participants || [] };
}

export async function findRoomByToken(token: string): Promise<{ room: Room; participants: RoomParticipant[] } | null> {
  const admin = getSupabaseAdmin();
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

  return { room, participants: participants || [] };
}

export async function joinRoom(roomId: string, token: string, displayName: string, userId?: string): Promise<{ participant: RoomParticipant; room: Room }> {
  const admin = getSupabaseAdmin();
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

  // Check if user already joined
  if (userId) {
    const existing = participants?.find(p => p.user_id === userId);
    if (existing) {
      return { participant: existing, room };
    }
  }

  const participantId = randomBytes(16).toString("base64url");
  const now = Date.now();
  
  const participant = {
    id: participantId,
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

  return { participant: participantData, room };
}

export async function leaveRoom(roomId: string, userId?: string, guestSessionId?: string) {
  const admin = getSupabaseAdmin();
  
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

  // Check if room is now empty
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

export async function updateRoomStatus(roomId: string, status: Room["status"]) {
  const admin = getSupabaseAdmin();
  await admin
    .from("rooms")
    .update({ status, closed_at: status === "closed" ? new Date().toISOString() : null })
    .eq("id", roomId);
}

export async function updateParticipantLastSeen(participantId: string) {
  const admin = getSupabaseAdmin();
  await admin
    .from("room_participants")
    .update({ last_seen_at: new Date().toISOString() })
    .eq("id", participantId);
}

export async function getRoomParticipants(roomId: string): Promise<RoomParticipant[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("room_participants")
    .select("*")
    .eq("room_id", roomId)
    .order("joined_at", { ascending: true });

  if (error) return [];
  return data || [];
}

export async function createSession(roomId: string) {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from("sessions")
    .insert({ room_id: roomId })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function endSession(sessionId: string) {
  const admin = getSupabaseAdmin();
  await admin
    .from("sessions")
    .update({ ended_at: new Date().toISOString() })
    .eq("id", sessionId);
}

export async function incrementCaptureCount(sessionId: string) {
  const admin = getSupabaseAdmin();
  await admin.rpc("increment_capture_count", { session_id: sessionId });
}