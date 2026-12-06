"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const authenticate_1 = require("../middleware/authenticate");
const validate_1 = require("../middleware/validate");
const profile_controller_1 = require("../controllers/profile.controller");
const router = (0, express_1.Router)();
const updateProfileSchema = zod_1.z.object({
    body: zod_1.z.object({
        display_name: zod_1.z.string().min(1).max(100).optional(),
    }),
});
const uploadAvatarSchema = zod_1.z.object({
    body: zod_1.z.object({
        avatar_data_url: zod_1.z.string().min(1, "Avatar data URL is required"),
    }),
});
// All routes require authentication
router.use(authenticate_1.authenticate);
router.get("/", profile_controller_1.getProfileHandler);
router.patch("/", (0, validate_1.validate)(updateProfileSchema), profile_controller_1.updateProfileHandler);
router.post("/avatar", (0, validate_1.validate)(uploadAvatarSchema), profile_controller_1.uploadAvatarHandler);
exports.default = router;
//# sourceMappingURL=profile.routes.js.map