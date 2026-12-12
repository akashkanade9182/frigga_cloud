import type { Request, Response } from "express";
import * as service from "../services/notification.service";
import {
  subscriptionInput,
  trackingParam,
  unsubscribeInput,
} from "../validators/notification.validators";
export const subscribe = async (req: Request, res: Response) => {
  const data = subscriptionInput.parse(req.body);
  res
    .status(201)
    .json({
      success: true,
      data: await service.saveSubscription(
        data.trackingToken,
        data.subscription,
      ),
    });
};
export const unsubscribe = async (req: Request, res: Response) => {
  const data = unsubscribeInput.parse(req.body);
  res.json({
    success: true,
    data: await service.removeSubscription(data.trackingToken, data.endpoint),
  });
};
export const track = async (req: Request, res: Response) => {
  const { trackingToken } = trackingParam.parse(req.params);
  res.json({
    success: true,
    data: await service.getTrackingOrder(trackingToken),
  });
};
