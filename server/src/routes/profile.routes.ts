import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/authenticate";
import { validate } from "../middleware/validate";
import { getProfileHandler, updateProfileHandler, uploadAvatarHandler } from "../controllers/profile.controller";

const router = Router();

const updateProfileSchema = z.object({
  body: z.object({
    display_name: z.string().min(1).max(100).optional(),
  }),
});

const uploadAvatarSchema = z.object({
  body: z.object({
    avatar_data_url: z.string().min(1, "Avatar data URL is required"),
  }),
});

// All routes require authentication
router.use(authenticate);

router.get("/", getProfileHandler);

router.patch("/", validate(updateProfileSchema), updateProfileHandler);

router.post("/avatar", validate(uploadAvatarSchema), uploadAvatarHandler);

export default router;