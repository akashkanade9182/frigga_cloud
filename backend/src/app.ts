import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import categoryRoutes from "./routes/category.routes";
import productRoutes from "./routes/product.routes";
import offerRoutes from "./routes/offer.routes";
import orderRoutes from "./routes/order.routes";
import { errorHandler } from "./middleware/errorHandler";
import notificationRoutes from "./routes/notification.routes";

const app = express();

// Security middleware
app.use(helmet());

// Allow frontend requests
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

// Parse JSON request body
app.use(express.json());

app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/notifications", notificationRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "CafePOS API is running",
  });
});

app.use(errorHandler);

export default app;
