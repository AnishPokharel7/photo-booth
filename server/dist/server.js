"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServer = startServer;
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const PORT = env_1.env.port;
async function startServer() {
    try {
        // Validate environment variables
        console.log("Starting server...");
        console.log(`Environment: ${env_1.env.nodeEnv}`);
        console.log(`Frontend URL: ${env_1.env.frontendUrl}`);
        console.log(`App Base URL: ${env_1.env.appBaseUrl}`);
        const server = app_1.default.listen(env_1.env.port, () => {
            console.log(`🚀 Server running on port ${env_1.env.port}`);
            console.log(`📍 Health check: http://localhost:${env_1.env.port}/health`);
            console.log(`🔗 API base: http://localhost:${env_1.env.port}/api/v1`);
        });
        // Graceful shutdown
        const shutdown = async (signal) => {
            console.log(`\n${signal} received. Shutting down gracefully...`);
            server.close(() => {
                console.log("Server closed");
                process.exit(0);
            });
            // Force close after 10 seconds
            setTimeout(() => {
                console.error("Forced shutdown after timeout");
                process.exit(1);
            }, 10000);
        };
        process.on("SIGTERM", () => shutdown("SIGTERM"));
        process.on("SIGINT", () => shutdown("SIGINT"));
    }
    catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}
startServer();
//# sourceMappingURL=server.js.map