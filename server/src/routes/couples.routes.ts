import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/authenticate";
import { validate } from "../middleware/validate";
import { createCoupleHandler, getCoupleHandler, createCoupleInviteHandler, validateCoupleInviteHandler, acceptCoupleInviteHandler, updateCoupleHandler } from "../controllers/couples.controller";

const router = Router();

const createCoupleSchema = z.object({
  body: z.object({
    partnerTwoId: z.string().uuid().optional(),
  }),
});

const createInviteSchema = z.object({
  body: z.object({
    coupleId: z.string().uuid(),
  }),
});

const validateInviteSchema = z.object({
  params: z.object({
    token: z.string().min(32, "Invalid token format"),
  }),
});

const acceptInviteSchema = z.object({
  body: z.object({
    token: z.string().min(32, "Invalid token format"),
  }),
});

const updateCoupleSchema = z.object({
  body: z.object({
    anniversary_date: z.string().date().optional(),
  }),
  params: z.object({
    coupleId: z.string().uuid(),
  }),
});

const getCoupleSchema = z.object({
  query: z.object({
    coupleId: z.string().uuid().optional(),
  }),
});

// All routes require authentication
router.use(authenticate);

router.post("/", validate(createCoupleSchema), createCoupleHandler);

router.get("/", validate(getCoupleSchema), getCoupleHandler);

router.get("/:coupleId", getCoupleHandler);

router.post("/invites", validate(createInviteSchema), createCoupleInviteHandler);

router.get("/invites/:token", validateCoupleInviteHandler);

router.post("/invites/:token/accept", validate(acceptInviteSchema), acceptCoupleInviteHandler);

router.patch("/:coupleId", validate(updateCoupleSchema), updateCoupleHandler);

export default router;