import { Router } from "express";
import { authenticate } from "../middleware/authenticate";
import { getSessionHandler, signOutHandler } from "../controllers/auth.controller";

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get("/session", getSessionHandler);

router.post("/sign-out", signOutHandler);

export default router;