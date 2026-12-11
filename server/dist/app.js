"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const env_1 = require("./config/env");
const error_handler_1 = require("./middleware/error-handler");
const authenticate_1 = require("./middleware/authenticate");
// Import routes
const profile_routes_1 = __importDefault(require("./routes/profile.routes"));
const rooms_routes_1 = __importDefault(require("./routes/rooms.routes"));
const invites_routes_1 = __importDefault(require("./routes/invites.routes"));
const photos_routes_1 = __importDefault(require("./routes/photos.routes"));
const albums_routes_1 = __importDefault(require("./routes/albums.routes"));
const couples_routes_1 = __importDefault(require("./routes/couples.routes"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const app = (0, express_1.default)();
// Security middleware
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false, // We'll handle CSP via headers if needed
}));
// CORS configuration
app.use((0, cors_1.default)({
    origin: env_1.env.frontendUrl,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));
// Request parsing
app.use(express_1.default.json({ limit: "10mb" }));
app.use(express_1.default.urlencoded({ extended: true, limit: "10mb" }));
// Request logging
if (env_1.env.nodeEnv !== "test") {
    app.use((0, morgan_1.default)("combined"));
}
// Health check endpoint
app.get("/health", (_req, res) => {
    res.json({
        success: true,
        data: { status: "ok", timestamp: new Date().toISOString() },
    });
});
// API routes
const apiRouter = express_1.default.Router();
// Public routes
apiRouter.get("/health", (_req, res) => {
    res.json({
        success: true,
        data: { status: "ok", timestamp: new Date().toISOString() },
    });
});
// Auth routes (protected)
apiRouter.use("/auth", auth_routes_1.default);
// Protected routes - require authentication
apiRouter.use(authenticate_1.authenticate);
// Profile routes
apiRouter.use("/profile", profile_routes_1.default);
// Rooms routes
apiRouter.use("/rooms", rooms_routes_1.default);
// Invitations routes
apiRouter.use("/invites", invites_routes_1.default);
// Photos routes
apiRouter.use("/photos", photos_routes_1.default);
// Albums routes
apiRouter.use("/albums", albums_routes_1.default);
// Couples routes
apiRouter.use("/couples", couples_routes_1.default);
app.use("/api/v1", apiRouter);
// 404 handler
app.use(error_handler_1.notFoundHandler);
// Error handler
app.use(error_handler_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map