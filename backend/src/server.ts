import http from "http";
import mongoose from "mongoose";
import { Server } from "socket.io";

import app from "./app";
import { connectDatabase } from "./config/database";
import { env } from "./config/env";
import Order from "./models/Order";
import { verifySmtpConfiguration } from "./services/email.service";

// Create HTTP server
const httpServer = http.createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: env.CLIENT_URL,
    methods: ["GET", "POST"],
    credentials: true,
  },
});
app.set("io", io);

// Socket connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on(
    "tracking:subscribe",
    async (
      trackingToken: unknown,
      acknowledge?: (result: { success: boolean }) => void,
    ) => {
      if (
        typeof trackingToken !== "string" ||
        !/^[\da-f]{64}$/i.test(trackingToken)
      ) {
        acknowledge?.({ success: false });
        return;
      }
      try {
        const order = await Order.findOne({ trackingToken }).select("_id");
        if (!order) {
          acknowledge?.({ success: false });
          return;
        }
        await socket.join(`tracking:${trackingToken}`);
        acknowledge?.({ success: true });
      } catch {
        acknowledge?.({ success: false });
      }
    },
  );

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Start server
const startServer = async (): Promise<void> => {
  try {
    console.log("Connecting to database...");

    await connectDatabase();
    void verifySmtpConfiguration();

    httpServer.listen(env.PORT, () => {
      console.log(`CafePOS server running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = (): void => {
  console.log("Shutting down server...");

  httpServer.close(async (error) => {
    if (error) {
      console.error("HTTP server shutdown failed:", error);
      process.exitCode = 1;
    }

    await mongoose.disconnect();

    console.log("MongoDB disconnected");

    process.exit();
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Start application
startServer();
