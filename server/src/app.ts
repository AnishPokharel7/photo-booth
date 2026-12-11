import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/error-handler";
import { authenticate } from "./middleware/authenticate";
import { validate } from "./middleware/validate";
import { z } from "zod";

// Import routes
import profileRoutes from "./routes/profile.routes";
import roomsRoutes from "./routes/rooms.routes";
import invitesRoutes from "./routes/invites.routes";
import photosRoutes from "./routes/photos.routes";
import albumsRoutes from "./routes/albums.routes";
import couplesRoutes from "./routes/couples.routes";
import authRoutes from "./routes/auth.routes";

const app = express();

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false, // We'll handle CSP via headers if needed
}));

// CORS configuration
app.use(cors({
  origin: env.frontendUrl,
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Request parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request logging
if (env.nodeEnv !== "test") {
  app.use(morgan("combined"));
}

// Health check endpoint
app.get("/health", (_req, res) => {
  res.json({
    success: true,
    data: { status: "ok", timestamp: new Date().toISOString() },
  });
});

// API routes
const apiRouter = express.Router();

// Public routes
apiRouter.get("/health", (_req, res) => {
  res.json({
    success: true,
    data: { status: "ok", timestamp: new Date().toISOString() },
  });
});

// Auth routes (protected)
apiRouter.use("/auth", authRoutes);

// Protected routes - require authentication
apiRouter.use(authenticate);

// Profile routes
apiRouter.use("/profile", profileRoutes);

// Rooms routes
apiRouter.use("/rooms", roomsRoutes);

// Invitations routes
apiRouter.use("/invites", invitesRoutes);

// Photos routes
apiRouter.use("/photos", photosRoutes);

// Albums routes
apiRouter.use("/albums", albumsRoutes);

// Couples routes
apiRouter.use("/couples", couplesRoutes);

app.use("/api/v1", apiRouter);

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

export default app;