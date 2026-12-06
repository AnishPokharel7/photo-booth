import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate";
import { validateInviteHandler, joinInviteHandler } from "../controllers/invites.controller";

const router = Router();

const validateInviteSchema = z.object({
  params: z.object({
    token: z.string().min(32, "Invalid token format"),
  }),
});

const joinInviteSchema = z.object({
  body: z.object({
    displayName: z.string().min(1).max(100),
    token: z.string().min(32, "Invalid token format"),
  }),
  params: z.object({
    token: z.string().min(32, "Invalid token format"),
  }),
});

// Public route - no auth required for validation
router.get("/:token", validate(validateInviteSchema), validateInviteHandler);

// Public route - no auth required for joining (guests can join)
router.post("/:token/join", validate(joinInviteSchema), joinInviteHandler);

export default router;