"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAlbumHandler = createAlbumHandler;
exports.getAlbumsHandler = getAlbumsHandler;
exports.getAlbumHandler = getAlbumHandler;
exports.updateAlbumHandler = updateAlbumHandler;
exports.deleteAlbumHandler = deleteAlbumHandler;
exports.addPhotoToAlbumHandler = addPhotoToAlbumHandler;
exports.removePhotoFromAlbumHandler = removePhotoFromAlbumHandler;
const albums_service_1 = require("../services/albums.service");
async function createAlbumHandler(req, res) {
    try {
        const album = await (0, albums_service_1.createAlbum)(req.body.coupleId, req.user.id, req.body.title, req.body.description);
        res.json({ success: true, data: album, message: "Album created successfully" });
    }
    catch (error) {
        console.error("Create album error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to create album" } });
    }
}
async function getAlbumsHandler(req, res) {
    try {
        const albums = await (0, albums_service_1.getAlbums)(req.query.coupleId);
        res.json({ success: true, data: albums });
    }
    catch (error) {
        console.error("Get albums error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get albums" } });
    }
}
async function getAlbumHandler(req, res) {
    try {
        const album = await (0, albums_service_1.getAlbum)(req.params.albumId);
        if (!album) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Album not found" } });
            return;
        }
        res.json({ success: true, data: album });
    }
    catch (error) {
        console.error("Get album error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get album" } });
    }
}
async function updateAlbumHandler(req, res) {
    try {
        const album = await (0, albums_service_1.updateAlbum)(req.params.albumId, req.body);
        if (!album) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Album not found" } });
            return;
        }
        res.json({ success: true, data: album, message: "Album updated successfully" });
    }
    catch (error) {
        console.error("Update album error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to update album" } });
    }
}
async function deleteAlbumHandler(req, res) {
    try {
        const result = await (0, albums_service_1.deleteAlbum)(req.params.albumId);
        if (!result) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Album not found" } });
            return;
        }
        res.json({ success: true, message: "Album deleted successfully" });
    }
    catch (error) {
        console.error("Delete album error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to delete album" } });
    }
}
async function addPhotoToAlbumHandler(req, res) {
    try {
        const result = await (0, albums_service_1.addPhotoToAlbum)(req.params.albumId, req.body.photoId);
        if (!result) {
            res.status(409).json({ success: false, error: { code: "CONFLICT", message: "Photo already in album" } });
            return;
        }
        res.json({ success: true, data: result, message: "Photo added to album" });
    }
    catch (error) {
        console.error("Add photo to album error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to add photo to album" } });
    }
}
async function removePhotoFromAlbumHandler(req, res) {
    try {
        const result = await (0, albums_service_1.removePhotoFromAlbum)(req.params.albumId, req.query.photoId);
        if (!result) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Photo not found in album" } });
            return;
        }
        res.json({ success: true, message: "Photo removed from album" });
    }
    catch (error) {
        console.error("Remove photo from album error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to remove photo from album" } });
    }
}
//# sourceMappingURL=albums.controller.js.map