import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/authenticate";
import { validate } from "../middleware/validate";
import { uploadPhotoHandler, getPhotosHandler, getPhotoHandler, updatePhotoHandler, deletePhotoHandler, toggleFavoriteHandler } from "../controllers/photos.controller";

const router = Router();

const uploadPhotoSchema = z.object({
  body: z.object({
    coupleId: z.string().uuid(),
    sessionId: z.string().uuid().optional(),
    dataUrl: z.string().min(1),
    caption: z.string().max(500).optional(),
    layout: z.enum(["side_by_side"]).optional(),
    filter: z.enum(["natural", "warm", "bw"]).optional(),
    capturedAt: z.string().datetime(),
  }),
});

const getPhotosSchema = z.object({
  query: z.object({
    coupleId: z.string().uuid(),
    limit: z.coerce.number().int().positive().max(100).default(50),
    offset: z.coerce.number().int().nonnegative().default(0),
  }),
});

const getPhotoSchema = z.object({
  params: z.object({
    photoId: z.string().uuid(),
  }),
});

const updatePhotoSchema = z.object({
  body: z.object({
    caption: z.string().max(500).optional(),
  }),
  params: z.object({
    photoId: z.string().uuid(),
  }),
});

const deletePhotoSchema = z.object({
  params: z.object({
    photoId: z.string().uuid(),
  }),
});

const favoriteSchema = z.object({
  body: z.object({
    favorite: z.boolean(),
  }),
  params: z.object({
    photoId: z.string().uuid(),
  }),
});

// All routes require authentication
router.use(authenticate);

router.post("/", validate(uploadPhotoSchema), uploadPhotoHandler);

router.get("/", validate(getPhotosSchema), getPhotosHandler);

router.get("/:photoId", validate(getPhotoSchema), getPhotoHandler);

router.patch("/:photoId", validate(updatePhotoSchema), updatePhotoHandler);

router.delete("/:photoId", validate(deletePhotoSchema), deletePhotoHandler);

router.post("/:photoId/favorite", validate(favoriteSchema), toggleFavoriteHandler);

export default router;