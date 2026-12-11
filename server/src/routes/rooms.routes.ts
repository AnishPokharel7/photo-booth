import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/authenticate";
import { optionalAuth } from "../middleware/authenticate";
import { validate } from "../middleware/validate";
import { createRoomHandler, getRoomHandler, joinRoomHandler, leaveRoomHandler, getRoomParticipantsHandler, getRoomAsGuestHandler } from "../controllers/rooms.controller";

const router = Router();

const createRoomSchema = z.object({
  body: z.object({
    mode: z.enum(["guest", "registered"]),
    displayName: z.string().min(1).max(100),
    coupleId: z.string().uuid().optional(),
  }),
});

const joinRoomSchema = z.object({
  body: z.object({
    displayName: z.string().min(1).max(100),
    token: z.string().min(32, "Invalid token format"),
  }),
  params: z.object({
    roomId: z.string().uuid(),
  }),
});

const leaveRoomSchema = z.object({
  body: z.object({
    guestSessionId: z.string().optional(),
  }),
  params: z.object({
    roomId: z.string().uuid(),
  }),
});

const getRoomSchema = z.object({
  params: z.object({
    roomId: z.string().uuid(),
  }),
});

const getParticipantsSchema = z.object({
  params: z.object({
    roomId: z.string().uuid(),
  }),
});

const getRoomAsGuestSchema = z.object({
  params: z.object({
    roomId: z.string().uuid(),
  }),
  query: z.object({
    guestSessionId: z.string().min(1, "Guest session ID required"),
  }),
});

// Public routes (no auth required)
router.get("/:roomId/guest", validate(getRoomAsGuestSchema), getRoomAsGuestHandler);

// All other routes require authentication
router.use(authenticate);

router.post("/", validate(createRoomSchema), createRoomHandler);

router.get("/:roomId", validate(getRoomSchema), getRoomHandler);

router.post("/:roomId/join", validate(joinRoomSchema), joinRoomHandler);

router.post("/:roomId/leave", validate(leaveRoomSchema), leaveRoomHandler);

router.get("/:roomId/participants", validate(getParticipantsSchema), getRoomParticipantsHandler);

export default router;