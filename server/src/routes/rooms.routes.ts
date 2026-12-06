import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/authenticate";
import { validate } from "../middleware/validate";
import { createRoomHandler, getRoomHandler, joinRoomHandler, leaveRoomHandler, getRoomParticipantsHandler } from "../controllers/rooms.controller";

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

// All routes require authentication
router.use(authenticate);

router.post("/", validate(createRoomSchema), createRoomHandler);

router.get("/:roomId", validate(getRoomSchema), getRoomHandler);

router.post("/:roomId/join", validate(joinRoomSchema), joinRoomHandler);

router.post("/:roomId/leave", validate(leaveRoomSchema), leaveRoomHandler);

router.get("/:roomId/participants", validate(getParticipantsSchema), getRoomParticipantsHandler);

export default router;