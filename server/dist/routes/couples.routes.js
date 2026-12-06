"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const authenticate_1 = require("../middleware/authenticate");
const validate_1 = require("../middleware/validate");
const couples_controller_1 = require("../controllers/couples.controller");
const router = (0, express_1.Router)();
const createCoupleSchema = zod_1.z.object({
    body: zod_1.z.object({
        partnerTwoId: zod_1.z.string().uuid().optional(),
    }),
});
const createInviteSchema = zod_1.z.object({
    body: zod_1.z.object({
        coupleId: zod_1.z.string().uuid(),
    }),
});
const validateInviteSchema = zod_1.z.object({
    params: zod_1.z.object({
        token: zod_1.z.string().min(32, "Invalid token format"),
    }),
});
const acceptInviteSchema = zod_1.z.object({
    body: zod_1.z.object({
        token: zod_1.z.string().min(32, "Invalid token format"),
    }),
});
const updateCoupleSchema = zod_1.z.object({
    body: zod_1.z.object({
        anniversary_date: zod_1.z.string().date().optional(),
    }),
    params: zod_1.z.object({
        coupleId: zod_1.z.string().uuid(),
    }),
});
const getCoupleSchema = zod_1.z.object({
    query: zod_1.z.object({
        coupleId: zod_1.z.string().uuid().optional(),
    }),
});
// All routes require authentication
router.use(authenticate_1.authenticate);
router.post("/", (0, validate_1.validate)(createCoupleSchema), couples_controller_1.createCoupleHandler);
router.get("/", (0, validate_1.validate)(getCoupleSchema), couples_controller_1.getCoupleHandler);
router.get("/:coupleId", couples_controller_1.getCoupleHandler);
router.post("/invites", (0, validate_1.validate)(createInviteSchema), couples_controller_1.createCoupleInviteHandler);
router.get("/invites/:token", couples_controller_1.validateCoupleInviteHandler);
router.post("/invites/:token/accept", (0, validate_1.validate)(acceptInviteSchema), couples_controller_1.acceptCoupleInviteHandler);
router.patch("/:coupleId", (0, validate_1.validate)(updateCoupleSchema), couples_controller_1.updateCoupleHandler);
exports.default = router;
//# sourceMappingURL=couples.routes.js.map