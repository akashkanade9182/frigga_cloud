import { Router } from "express";
import * as controller from "../controllers/order.controller";
import { asyncHandler } from "../utils/asyncHandler";
const router = Router();
router.get("/", asyncHandler(controller.list));
router.get("/overview", asyncHandler(controller.overview));
router.post("/", asyncHandler(controller.create));
router.get("/:id", asyncHandler(controller.get));
router.patch("/:id/status", asyncHandler(controller.updateStatus));

export default router;
