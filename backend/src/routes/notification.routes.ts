import { Router } from "express";
import * as controller from "../controllers/notification.controller";
import { asyncHandler } from "../utils/asyncHandler";
const router = Router();
router.post("/subscribe", asyncHandler(controller.subscribe));
router.delete("/subscribe", asyncHandler(controller.unsubscribe));
router.get("/orders/:trackingToken", asyncHandler(controller.track));

export default router;
