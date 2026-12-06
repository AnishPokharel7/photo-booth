"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const authenticate_1 = require("../middleware/authenticate");
const validate_1 = require("../middleware/validate");
const albums_controller_1 = require("../controllers/albums.controller");
const router = (0, express_1.Router)();
const createAlbumSchema = zod_1.z.object({
    body: zod_1.z.object({
        coupleId: zod_1.z.string().uuid(),
        title: zod_1.z.string().min(1).max(100),
        description: zod_1.z.string().max(500).optional(),
    }),
});
const getAlbumsSchema = zod_1.z.object({
    query: zod_1.z.object({
        coupleId: zod_1.z.string().uuid(),
    }),
});
const getAlbumSchema = zod_1.z.object({
    params: zod_1.z.object({
        albumId: zod_1.z.string().uuid(),
    }),
});
const updateAlbumSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1).max(100).optional(),
        description: zod_1.z.string().max(500).optional(),
        coverPhotoId: zod_1.z.string().uuid().optional(),
    }),
    params: zod_1.z.object({
        albumId: zod_1.z.string().uuid(),
    }),
});
const deleteAlbumSchema = zod_1.z.object({
    params: zod_1.z.object({
        albumId: zod_1.z.string().uuid(),
    }),
});
const addPhotoToAlbumSchema = zod_1.z.object({
    body: zod_1.z.object({
        photoId: zod_1.z.string().uuid(),
    }),
    params: zod_1.z.object({
        albumId: zod_1.z.string().uuid(),
    }),
});
const removePhotoFromAlbumSchema = zod_1.z.object({
    params: zod_1.z.object({
        albumId: zod_1.z.string().uuid(),
    }),
    query: zod_1.z.object({
        photoId: zod_1.z.string().uuid(),
    }),
});
// All routes require authentication
router.use(authenticate_1.authenticate);
router.post("/", (0, validate_1.validate)(createAlbumSchema), albums_controller_1.createAlbumHandler);
router.get("/", (0, validate_1.validate)(getAlbumsSchema), albums_controller_1.getAlbumsHandler);
router.get("/:albumId", (0, validate_1.validate)(getAlbumSchema), albums_controller_1.getAlbumHandler);
router.patch("/:albumId", (0, validate_1.validate)(updateAlbumSchema), albums_controller_1.updateAlbumHandler);
router.delete("/:albumId", (0, validate_1.validate)(deleteAlbumSchema), albums_controller_1.deleteAlbumHandler);
router.post("/:albumId/photos", (0, validate_1.validate)(addPhotoToAlbumSchema), albums_controller_1.addPhotoToAlbumHandler);
router.delete("/:albumId/photos/:photoId", (0, validate_1.validate)(removePhotoFromAlbumSchema), albums_controller_1.removePhotoFromAlbumHandler);
exports.default = router;
//# sourceMappingURL=albums.routes.js.map