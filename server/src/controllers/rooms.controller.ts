import { Response, Request } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
import { createRoom, getRoom, joinRoom, leaveRoom, getRoomWithParticipants, findRoomByToken, getRoomParticipants, getRoomWithParticipants as getRoomWithParticipantsService } from "../services/rooms.service";
import { getSupabaseAdmin } from "../config/supabase";
import { randomBytes, createHash } from "crypto";
import { env } from "../config/env";

export async function createRoomHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await createRoom({
      mode: req.body.mode,
      displayName: req.body.displayName,
      coupleId: req.body.coupleId,
      userId: req.user?.id,
    });
    const inviteLink = `${env.appBaseUrl}/invite/${result.token}`;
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
  } catch (error) {
    console.error("Create room error:", error);
    if (error instanceof Error && error.message.includes("Application base URL is not configured")) {
      res.status(500).json({ success: false, error: { code: "CONFIG_ERROR", message: "Server configuration error: Application URL not set" } });
      return;
    }
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to create room" } });
  }
}

export async function getRoomHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const room = await getRoom(req.params.roomId);
    if (!room) {
      res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Room not found" } });
      return;
    }
    res.json({ success: true, data: room });
  } catch (error) {
    console.error("Get room error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get room" } });
  }
}

export async function joinRoomHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await joinRoom(
      req.params.roomId,
      req.body.token,
      req.body.displayName,
      req.user?.id
    );
    res.json({ success: true, data: result, message: "Joined room successfully" });
  } catch (error) {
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

export async function leaveRoomHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    await leaveRoom(req.params.roomId, req.user?.id, req.body.guestSessionId);
    res.json({ success: true, message: "Left room successfully" });
  } catch (error) {
    console.error("Leave room error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to leave room" } });
  }
}

export async function getRoomParticipantsHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const participants = await getRoomParticipants(req.params.roomId);
    res.json({ success: true, data: participants });
  } catch (error) {
    console.error("Get participants error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get participants" } });
  }
}

export async function getRoomAsGuestHandler(req: Request, res: Response): Promise<void> {
  try {
    const roomId = req.params.roomId;
    const guestSessionId = req.query.guestSessionId as string;

    if (!guestSessionId) {
      res.status(400).json({ success: false, error: { code: "MISSING_GUEST_SESSION", message: "Guest session ID required" } });
      return;
    }

    const admin = getSupabaseAdmin() as any;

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
    const roomData = await getRoomWithParticipantsService(roomId);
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
  } catch (error) {
    console.error("Get room as guest error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get room" } });
  }
}