import app from "./app";
import { env } from "./config/env";

const PORT = env.port;

export async function startServer(): Promise<void> {
  try {
    // Validate environment variables
    console.log("Starting server...");
    console.log(`Environment: ${env.nodeEnv}`);
    console.log(`Frontend URL: ${env.frontendUrl}`);
    console.log(`App Base URL: ${env.appBaseUrl}`);

    const server = app.listen(env.port, () => {
      console.log(`🚀 Server running on port ${env.port}`);
      console.log(`📍 Health check: http://localhost:${env.port}/health`);
      console.log(`🔗 API base: http://localhost:${env.port}/api/v1`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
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
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();