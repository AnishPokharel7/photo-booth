"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadPhotoHandler = uploadPhotoHandler;
exports.getPhotosHandler = getPhotosHandler;
exports.getPhotoHandler = getPhotoHandler;
exports.updatePhotoHandler = updatePhotoHandler;
exports.deletePhotoHandler = deletePhotoHandler;
exports.toggleFavoriteHandler = toggleFavoriteHandler;
const photos_service_1 = require("../services/photos.service");
async function uploadPhotoHandler(req, res) {
    try {
        const photo = await (0, photos_service_1.uploadPhoto)({
            coupleId: req.body.coupleId,
            sessionId: req.body.sessionId,
            userId: req.user.id,
            dataUrl: req.body.dataUrl,
            caption: req.body.caption,
            layout: req.body.layout,
            filter: req.body.filter,
            capturedAt: req.body.capturedAt,
        });
        res.json({ success: true, data: photo, message: "Photo uploaded successfully" });
    }
    catch (error) {
        console.error("Upload photo error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to upload photo" } });
    }
}
async function getPhotosHandler(req, res) {
    try {
        const photos = await (0, photos_service_1.getPhotos)(req.query.coupleId, parseInt(req.query.limit) || 50, parseInt(req.query.offset) || 0);
        res.json({ success: true, data: photos });
    }
    catch (error) {
        console.error("Get photos error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get photos" } });
    }
}
async function getPhotoHandler(req, res) {
    try {
        const photo = await (0, photos_service_1.getPhoto)(req.params.photoId);
        if (!photo) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Photo not found" } });
            return;
        }
        res.json({ success: true, data: photo });
    }
    catch (error) {
        console.error("Get photo error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get photo" } });
    }
}
async function updatePhotoHandler(req, res) {
    try {
        const photo = await (0, photos_service_1.updatePhoto)(req.params.photoId, req.body.caption, req.user.id);
        if (!photo) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Photo not found" } });
            return;
        }
        res.json({ success: true, data: photo, message: "Photo updated successfully" });
    }
    catch (error) {
        console.error("Update photo error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to update photo" } });
    }
}
async function deletePhotoHandler(req, res) {
    try {
        const result = await (0, photos_service_1.deletePhoto)(req.params.photoId, req.user.id);
        if (!result) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Photo not found" } });
            return;
        }
        res.json({ success: true, message: "Photo deleted successfully" });
    }
    catch (error) {
        console.error("Delete photo error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to delete photo" } });
    }
}
async function toggleFavoriteHandler(req, res) {
    try {
        const result = await (0, photos_service_1.toggleFavorite)(req.params.photoId, req.user.id);
        res.json({ success: true, data: result, message: result.favorited ? "Added to favorites" : "Removed from favorites" });
    }
    catch (error) {
        console.error("Toggle favorite error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to toggle favorite" } });
    }
}
//# sourceMappingURL=photos.controller.js.map