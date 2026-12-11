"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRoomHandler = createRoomHandler;
exports.getRoomHandler = getRoomHandler;
exports.joinRoomHandler = joinRoomHandler;
exports.leaveRoomHandler = leaveRoomHandler;
exports.getRoomParticipantsHandler = getRoomParticipantsHandler;
exports.getRoomAsGuestHandler = getRoomAsGuestHandler;
const rooms_service_1 = require("../services/rooms.service");
const supabase_1 = require("../config/supabase");
const env_1 = require("../config/env");
async function createRoomHandler(req, res) {
    try {
        const result = await (0, rooms_service_1.createRoom)({
            mode: req.body.mode,
            displayName: req.body.displayName,
            coupleId: req.body.coupleId,
            userId: req.user?.id,
        });
        const inviteLink = `${env_1.env.appBaseUrl}/invite/${result.token}`;
        res.json({
            success: true,
            data: {
                room: result.room,
                inviteLink,
                inviteToken: result.token,
                participant: result.participant,
            },
            message: "Room created successfully",
        });
    }
    catch (error) {
        console.error("Create room error:", error);
        if (error instanceof Error && error.message.includes("Application base URL is not configured")) {
            res.status(500).json({ success: false, error: { code: "CONFIG_ERROR", message: "Server configuration error: Application URL not set" } });
            return;
        }
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to create room" } });
    }
}
async function getRoomHandler(req, res) {
    try {
        const room = await (0, rooms_service_1.getRoom)(req.params.roomId);
        if (!room) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Room not found" } });
            return;
        }
        res.json({ success: true, data: room });
    }
    catch (error) {
        console.error("Get room error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get room" } });
    }
}
async function joinRoomHandler(req, res) {
    try {
        const result = await (0, rooms_service_1.joinRoom)(req.params.roomId, req.body.token, req.body.displayName, req.user?.id);
        res.json({ success: true, data: result, message: "Joined room successfully" });
    }
    catch (error) {
        console.error("Join room error:", error);
        if (error instanceof Error) {
            if (error.message.includes("Invalid invitation")) {
                res.status(404).json({ success: false, error: { code: "INVALID_INVITATION", message: "Invalid invitation" } });
                return;
            }
            if (error.message.includes("expired")) {
                res.status(410).json({ success: false, error: { code: "EXPIRED", message: "Invitation expired" } });
                return;
            }
            if (error.message.includes("full")) {
                res.status(409).json({ success: false, error: { code: "FULL", message: "Booth is full" } });
                return;
            }
            if (error.message.includes("not available")) {
                res.status(400).json({ success: false, error: { code: "UNAVAILABLE", message: "Room is not available" } });
                return;
            }
        }
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to join room" } });
    }
}
async function leaveRoomHandler(req, res) {
    try {
        await (0, rooms_service_1.leaveRoom)(req.params.roomId, req.user?.id, req.body.guestSessionId);
        res.json({ success: true, message: "Left room successfully" });
    }
    catch (error) {
        console.error("Leave room error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to leave room" } });
    }
}
async function getRoomParticipantsHandler(req, res) {
    try {
        const participants = await (0, rooms_service_1.getRoomParticipants)(req.params.roomId);
        res.json({ success: true, data: participants });
    }
    catch (error) {
        console.error("Get participants error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get participants" } });
    }
}
async function getRoomAsGuestHandler(req, res) {
    try {
        const roomId = req.params.roomId;
        const guestSessionId = req.query.guestSessionId;
        if (!guestSessionId) {
            res.status(400).json({ success: false, error: { code: "MISSING_GUEST_SESSION", message: "Guest session ID required" } });
            return;
        }
        const admin = (0, supabase_1.getSupabaseAdmin)();
        // Verify the guest session exists and is active in this room
        const { data: participant, error: participantError } = await admin
            .from("room_participants")
            .select("*")
            .eq("room_id", roomId)
            .eq("guest_session_id", guestSessionId)
            .is("left_at", null)
            .maybeSingle();
        if (participantError || !participant) {
            res.status(403).json({ success: false, error: { code: "INVALID_GUEST_SESSION", message: "Invalid or expired guest session" } });
            return;
        }
        // Get room with participants
        const roomData = await (0, rooms_service_1.getRoomWithParticipants)(roomId);
        if (!roomData) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Room not found" } });
            return;
        }
        // Check if room is expired
        if (roomData.room.status === "expired" || new Date(roomData.room.expires_at).getTime() <= Date.now()) {
            res.status(410).json({ success: false, error: { code: "EXPIRED", message: "Room has expired" } });
            return;
        }
        res.json({
            success: true,
            data: {
                room: roomData.room,
                participants: roomData.participants,
                currentParticipant: participant,
            },
        });
    }
    catch (error) {
        console.error("Get room as guest error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get room" } });
    }
}
//# sourceMappingURL=rooms.controller.js.map