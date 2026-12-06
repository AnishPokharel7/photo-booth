"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateInvite = validateInvite;
exports.joinInvite = joinInvite;
const supabase_1 = require("../config/supabase");
const crypto_1 = require("crypto");
async function validateInvite(token) {
    if (!token || token.length < 32) {
        return null;
    }
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const tokenHash = (0, crypto_1.createHash)("sha256").update(token).digest("hex");
    const { data: room, error } = await admin
        .from("rooms")
        .select("*")
        .eq("invite_token_hash", tokenHash)
        .single();
    if (error || !room)
        return null;
    if (room.status === "expired" || new Date(room.expires_at).getTime() <= Date.now()) {
        return { roomId: room.id, creatorName: "Someone", status: "expired", isRegistered: false };
    }
    if (room.status === "closed") {
        return { roomId: room.id, creatorName: "Someone", status: "invalid", isRegistered: false };
    }
    const { data: participants, error: participantsError } = await admin
        .from("room_participants")
        .select("*")
        .eq("room_id", room.id)
        .is("left_at", null);
    if (participantsError)
        return null;
    if (participants && participants.length >= 2) {
        return { roomId: room.id, creatorName: "Someone", status: "full", isRegistered: false };
    }
    return {
        roomId: room.id,
        creatorName: "Someone",
        status: "valid",
        isRegistered: !!room.couple_id,
    };
}
async function joinInvite(token, displayName, roomId) {
    if (!displayName.trim()) {
        throw new Error("Display name required");
    }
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
        await admin.from("rooms").update({ status: "expired" }).eq("id", room.id);
        throw new Error("Invitation expired");
    }
    if (room.status !== "waiting" && room.status !== "active") {
        throw new Error("Room is not available");
    }
    const { data: participants, error: participantsError } = await admin
        .from("room_participants")
        .select("*")
        .eq("room_id", room.id)
        .is("left_at", null);
    if (participantsError)
        throw participantsError;
    if ((participants?.length || 0) >= 2) {
        throw new Error("Booth is full");
    }
    const now = Date.now();
    const participant = {
        id: crypto.randomUUID(),
        room_id: room.id,
        user_id: null,
        guest_session_id: crypto.randomUUID(),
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
        .eq("id", room.id);
    return { success: true, roomId: room.id };
}
//# sourceMappingURL=invites.service.js.map