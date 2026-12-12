import mongoose from "mongoose";
import { env } from "./env";

export const connectDatabase = async (): Promise<void> => {
  try {
    console.log("Connecting to MongoDB...");
    console.log("MongoDB URI:", env.MONGODB_URI);

    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log("MongoDB connected successfully!");
    console.log("Database name:", mongoose.connection.name);
  } catch (error) {
    console.error("MongoDB connection failed!");

    if (error instanceof Error) {
      console.error("Error message:", error.message);
    }

    throw error;
  }
};
