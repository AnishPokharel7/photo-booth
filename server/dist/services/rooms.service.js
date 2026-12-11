"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRoom = createRoom;
exports.getRoom = getRoom;
exports.getRoomWithParticipants = getRoomWithParticipants;
exports.findRoomByToken = findRoomByToken;
exports.joinRoom = joinRoom;
exports.leaveRoom = leaveRoom;
exports.updateRoomStatus = updateRoomStatus;
exports.updateParticipantLastSeen = updateParticipantLastSeen;
exports.getRoomParticipants = getRoomParticipants;
const supabase_1 = require("../config/supabase");
const crypto_1 = require("crypto");
async function createRoom(input) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const token = (0, crypto_1.randomBytes)(32).toString("base64url");
    const tokenHash = (0, crypto_1.createHash)("sha256").update(token).digest("hex");
    const now = Date.now();
    const expiresAt = new Date(now + 24 * 60 * 60 * 1000).toISOString();
    const room = {
        couple_id: input.coupleId || null,
        created_by_user_id: input.userId || null,
        invite_token_hash: tokenHash,
        status: "waiting",
        expires_at: expiresAt,
        created_at: new Date(now).toISOString(),
    };
    const { data: roomData, error: roomError } = await admin
        .from("rooms")
        .insert(room)
        .select()
        .single();
    if (roomError)
        throw roomError;
    const guestSessionId = input.mode === "guest" ? (0, crypto_1.randomBytes)(16).toString("base64url") : null;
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
        participant: participantData,
    };
}
async function getRoom(roomId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("rooms")
        .select("*")
        .eq("id", roomId)
        .single();
    if (error)
        return null;
    const room = data;
    if (room && room.status !== "expired" && new Date(room.expires_at).getTime() <= Date.now()) {
        await updateRoomStatus(roomId, "expired");
        return { ...room, status: "expired" };
    }
    return room;
}
async function getRoomWithParticipants(roomId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data: room, error: roomError } = await admin
        .from("rooms")
        .select("*")
        .eq("id", roomId)
        .single();
    if (roomError)
        return null;
    const { data: participants, error: participantsError } = await admin
        .from("room_participants")
        .select("*")
        .eq("room_id", roomId)
        .order("joined_at", { ascending: true });
    if (participantsError)
        return null;
    return { room: room, participants: (participants || []) };
}
async function findRoomByToken(token) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const tokenHash = (0, crypto_1.createHash)("sha256").update(token).digest("hex");
    const { data: room, error: roomError } = await admin
        .from("rooms")
        .select("*")
        .eq("invite_token_hash", tokenHash)
        .single();
    if (roomError || !room)
        return null;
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
    if (participantsError)
        return null;
    return { room: room, participants: (participants || []) };
}
async function joinRoom(roomId, token, displayName, userId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const tokenHash = (0, crypto_1.createHash)("sha256").update(token).digest("hex");
    const { data: room, error: roomError } = await admin
        .from("rooms")
        .select("*")
        .eq("id", roomId)
        .single();
    if (roomError || !room)
        throw new Error("Invalid invitation");
    if (room.invite_token_hash !== tokenHash)
        throw new Error("Invalid invitation");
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
    if (participantsError)
        throw participantsError;
    if ((participants?.length || 0) >= 2) {
        throw new Error("Booth is full");
    }
    if (userId) {
        const existing = participants?.find((p) => p.user_id === userId);
        if (existing) {
            return { participant: existing, room: room };
        }
    }
    const now = Date.now();
    const participant = {
        room_id: roomId,
        user_id: userId || null,
        guest_session_id: userId ? null : (0, crypto_1.randomBytes)(16).toString("base64url"),
        display_name: displayName,
        joined_at: new Date(now).toISOString(),
        last_seen_at: new Date(now).toISOString(),
    };
    const { data: participantData, error: participantError } = await admin
        .from("room_participants")
        .insert(participant)
        .select()
        .single();
    if (participantError)
        throw participantError;
    await admin
        .from("rooms")
        .update({ status: "active", updated_at: new Date().toISOString() })
        .eq("id", roomId);
    return { participant: participantData, room: room };
}
async function leaveRoom(roomId, userId, guestSessionId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    let query = admin
        .from("room_participants")
        .update({ left_at: new Date().toISOString() })
        .eq("room_id", roomId);
    if (userId) {
        query = query.eq("user_id", userId);
    }
    else if (guestSessionId) {
        query = query.eq("guest_session_id", guestSessionId);
    }
    else {
        throw new Error("Either userId or guestSessionId required");
    }
    const { error } = await query;
    if (error)
        throw error;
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
async function updateRoomStatus(roomId, status) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    await admin
        .from("rooms")
        .update({ status, closed_at: status === "closed" ? new Date().toISOString() : null })
        .eq("id", roomId);
}
async function updateParticipantLastSeen(participantId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    await admin
        .from("room_participants")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("id", participantId);
}
async function getRoomParticipants(roomId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("room_participants")
        .select("*")
        .eq("room_id", roomId)
        .order("joined_at", { ascending: true });
    if (error)
        return [];
    return (data || []);
}
//# sourceMappingURL=rooms.service.js.map