"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfileHandler = getProfileHandler;
exports.updateProfileHandler = updateProfileHandler;
exports.uploadAvatarHandler = uploadAvatarHandler;
const profile_service_1 = require("../services/profile.service");
async function getProfileHandler(req, res) {
    try {
        const profile = await (0, profile_service_1.getProfile)(req.user.id);
        if (!profile) {
            res.status(404).json({
                success: false,
                error: { code: "NOT_FOUND", message: "Profile not found" },
            });
            return;
        }
        res.json({ success: true, data: profile });
    }
    catch (error) {
        console.error("Get profile error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get profile" } });
    }
}
async function updateProfileHandler(req, res) {
    try {
        const profile = await (0, profile_service_1.updateProfile)(req.user.id, req.body);
        if (!profile) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Profile not found" } });
            return;
        }
        res.json({ success: true, data: profile, message: "Profile updated successfully" });
    }
    catch (error) {
        console.error("Update profile error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to update profile" } });
    }
}
async function uploadAvatarHandler(req, res) {
    try {
        const profile = await (0, profile_service_1.uploadAvatar)(req.user.id, req.body.avatar_data_url);
        res.json({ success: true, data: profile, message: "Avatar updated successfully" });
    }
    catch (error) {
        console.error("Upload avatar error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to upload avatar" } });
    }
}
//# sourceMappingURL=profile.controller.js.map