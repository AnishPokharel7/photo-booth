"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const authenticate_1 = require("../middleware/authenticate");
const validate_1 = require("../middleware/validate");
const rooms_controller_1 = require("../controllers/rooms.controller");
const router = (0, express_1.Router)();
const createRoomSchema = zod_1.z.object({
    body: zod_1.z.object({
        mode: zod_1.z.enum(["guest", "registered"]),
        displayName: zod_1.z.string().min(1).max(100),
        coupleId: zod_1.z.string().uuid().optional(),
    }),
});
const joinRoomSchema = zod_1.z.object({
    body: zod_1.z.object({
        displayName: zod_1.z.string().min(1).max(100),
        token: zod_1.z.string().min(32, "Invalid token format"),
    }),
    params: zod_1.z.object({
        roomId: zod_1.z.string().uuid(),
    }),
});
const leaveRoomSchema = zod_1.z.object({
    body: zod_1.z.object({
        guestSessionId: zod_1.z.string().optional(),
    }),
    params: zod_1.z.object({
        roomId: zod_1.z.string().uuid(),
    }),
});
const getRoomSchema = zod_1.z.object({
    params: zod_1.z.object({
        roomId: zod_1.z.string().uuid(),
    }),
});
const getParticipantsSchema = zod_1.z.object({
    params: zod_1.z.object({
        roomId: zod_1.z.string().uuid(),
    }),
});
const getRoomAsGuestSchema = zod_1.z.object({
    params: zod_1.z.object({
        roomId: zod_1.z.string().uuid(),
    }),
    query: zod_1.z.object({
        guestSessionId: zod_1.z.string().min(1, "Guest session ID required"),
    }),
});
// Public routes (no auth required)
router.get("/:roomId/guest", (0, validate_1.validate)(getRoomAsGuestSchema), rooms_controller_1.getRoomAsGuestHandler);
// All other routes require authentication
router.use(authenticate_1.authenticate);
router.post("/", (0, validate_1.validate)(createRoomSchema), rooms_controller_1.createRoomHandler);
router.get("/:roomId", (0, validate_1.validate)(getRoomSchema), rooms_controller_1.getRoomHandler);
router.post("/:roomId/join", (0, validate_1.validate)(joinRoomSchema), rooms_controller_1.joinRoomHandler);
router.post("/:roomId/leave", (0, validate_1.validate)(leaveRoomSchema), rooms_controller_1.leaveRoomHandler);
router.get("/:roomId/participants", (0, validate_1.validate)(getParticipantsSchema), rooms_controller_1.getRoomParticipantsHandler);
exports.default = router;
//# sourceMappingURL=rooms.routes.js.map