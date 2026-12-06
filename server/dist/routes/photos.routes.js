"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const authenticate_1 = require("../middleware/authenticate");
const validate_1 = require("../middleware/validate");
const photos_controller_1 = require("../controllers/photos.controller");
const router = (0, express_1.Router)();
const uploadPhotoSchema = zod_1.z.object({
    body: zod_1.z.object({
        coupleId: zod_1.z.string().uuid(),
        sessionId: zod_1.z.string().uuid().optional(),
        dataUrl: zod_1.z.string().min(1),
        caption: zod_1.z.string().max(500).optional(),
        layout: zod_1.z.enum(["side_by_side"]).optional(),
        filter: zod_1.z.enum(["natural", "warm", "bw"]).optional(),
        capturedAt: zod_1.z.string().datetime(),
    }),
});
const getPhotosSchema = zod_1.z.object({
    query: zod_1.z.object({
        coupleId: zod_1.z.string().uuid(),
        limit: zod_1.z.coerce.number().int().positive().max(100).default(50),
        offset: zod_1.z.coerce.number().int().nonnegative().default(0),
    }),
});
const getPhotoSchema = zod_1.z.object({
    params: zod_1.z.object({
        photoId: zod_1.z.string().uuid(),
    }),
});
const updatePhotoSchema = zod_1.z.object({
    body: zod_1.z.object({
        caption: zod_1.z.string().max(500).optional(),
    }),
    params: zod_1.z.object({
        photoId: zod_1.z.string().uuid(),
    }),
});
const deletePhotoSchema = zod_1.z.object({
    params: zod_1.z.object({
        photoId: zod_1.z.string().uuid(),
    }),
});
const favoriteSchema = zod_1.z.object({
    body: zod_1.z.object({
        favorite: zod_1.z.boolean(),
    }),
    params: zod_1.z.object({
        photoId: zod_1.z.string().uuid(),
    }),
});
// All routes require authentication
router.use(authenticate_1.authenticate);
router.post("/", (0, validate_1.validate)(uploadPhotoSchema), photos_controller_1.uploadPhotoHandler);
router.get("/", (0, validate_1.validate)(getPhotosSchema), photos_controller_1.getPhotosHandler);
router.get("/:photoId", (0, validate_1.validate)(getPhotoSchema), photos_controller_1.getPhotoHandler);
router.patch("/:photoId", (0, validate_1.validate)(updatePhotoSchema), photos_controller_1.updatePhotoHandler);
router.delete("/:photoId", (0, validate_1.validate)(deletePhotoSchema), photos_controller_1.deletePhotoHandler);
router.post("/:photoId/favorite", (0, validate_1.validate)(favoriteSchema), photos_controller_1.toggleFavoriteHandler);
exports.default = router;
//# sourceMappingURL=photos.routes.js.map