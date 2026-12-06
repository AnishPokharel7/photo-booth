"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const validate_1 = require("../middleware/validate");
const invites_controller_1 = require("../controllers/invites.controller");
const router = (0, express_1.Router)();
const validateInviteSchema = zod_1.z.object({
    params: zod_1.z.object({
        token: zod_1.z.string().min(32, "Invalid token format"),
    }),
});
const joinInviteSchema = zod_1.z.object({
    body: zod_1.z.object({
        displayName: zod_1.z.string().min(1).max(100),
        token: zod_1.z.string().min(32, "Invalid token format"),
    }),
    params: zod_1.z.object({
        token: zod_1.z.string().min(32, "Invalid token format"),
    }),
});
// Public route - no auth required for validation
router.get("/:token", (0, validate_1.validate)(validateInviteSchema), invites_controller_1.validateInviteHandler);
// Public route - no auth required for joining (guests can join)
router.post("/:token/join", (0, validate_1.validate)(joinInviteSchema), invites_controller_1.joinInviteHandler);
exports.default = router;
//# sourceMappingURL=invites.routes.js.map