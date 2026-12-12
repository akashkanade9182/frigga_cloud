import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res
      .status(400)
      .json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({ success: false, message: error.message });
    return;
  }

  if (error?.code === 11000) {
    res
      .status(409)
      .json({ success: false, message: "Category name already exists" });
    return;
  }

  const status = error instanceof ApiError ? error.statusCode : 500;

  res
    .status(status)
    .json({
      success: false,
      message: status === 500 ? "Internal server error" : error.message,
    });
};
