import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/authenticate";
import { validate } from "../middleware/validate";
import { createAlbumHandler, getAlbumsHandler, getAlbumHandler, updateAlbumHandler, deleteAlbumHandler, addPhotoToAlbumHandler, removePhotoFromAlbumHandler } from "../controllers/albums.controller";

const router = Router();

const createAlbumSchema = z.object({
  body: z.object({
    coupleId: z.string().uuid(),
    title: z.string().min(1).max(100),
    description: z.string().max(500).optional(),
  }),
});

const getAlbumsSchema = z.object({
  query: z.object({
    coupleId: z.string().uuid(),
  }),
});

const getAlbumSchema = z.object({
  params: z.object({
    albumId: z.string().uuid(),
  }),
});

const updateAlbumSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(100).optional(),
    description: z.string().max(500).optional(),
    coverPhotoId: z.string().uuid().optional(),
  }),
  params: z.object({
    albumId: z.string().uuid(),
  }),
});

const deleteAlbumSchema = z.object({
  params: z.object({
    albumId: z.string().uuid(),
  }),
});

const addPhotoToAlbumSchema = z.object({
  body: z.object({
    photoId: z.string().uuid(),
  }),
  params: z.object({
    albumId: z.string().uuid(),
  }),
});

const removePhotoFromAlbumSchema = z.object({
  params: z.object({
    albumId: z.string().uuid(),
  }),
  query: z.object({
    photoId: z.string().uuid(),
  }),
});

// All routes require authentication
router.use(authenticate);

router.post("/", validate(createAlbumSchema), createAlbumHandler);

router.get("/", validate(getAlbumsSchema), getAlbumsHandler);

router.get("/:albumId", validate(getAlbumSchema), getAlbumHandler);

router.patch("/:albumId", validate(updateAlbumSchema), updateAlbumHandler);

router.delete("/:albumId", validate(deleteAlbumSchema), deleteAlbumHandler);

router.post("/:albumId/photos", validate(addPhotoToAlbumSchema), addPhotoToAlbumHandler);

router.delete("/:albumId/photos/:photoId", validate(removePhotoFromAlbumSchema), removePhotoFromAlbumHandler);

export default router;