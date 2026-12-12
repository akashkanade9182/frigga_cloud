import type { Request, Response } from "express";
import * as service from "../services/order.service";
import { objectIdParam } from "../validators/catalog.validators";
import {
  createOrderInput,
  orderOverviewQuery,
  orderQuery,
  statusInput,
} from "../validators/order.validators";
import { notifyCustomer } from "../services/notification.service";
import {
  sendOrderConfirmationEmail,
  sendOrderStatusEmail,
} from "../services/email.service";

export const create = async (req: Request, res: Response) => {
  const order = await service.createOrder(createOrderInput.parse(req.body));
  const io = req.app.get("io");
  const {
    trackingToken: _trackingToken,
    customerEmail: _customerEmail,
    ...eventOrder
  } = order.toObject();
  io?.emit("order:created", eventOrder);
  await notifyCustomer(io, order);
  void sendOrderConfirmationEmail(order).catch(() =>
    console.error("Order confirmation email could not be sent."),
  );
  res.status(201).json({ success: true, data: order });
};
export const list = async (req: Request, res: Response) =>
  res.json({
    success: true,
    data: await service.listOrders(orderQuery.parse(req.query)),
  });
export const overview = async (req: Request, res: Response) => {
  const { startDate, endDate } = orderOverviewQuery.parse(req.query);
  res.json({
    success: true,
    data: await service.getOrderOverview(startDate, endDate),
  });
};
export const get = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params);
  res.json({ success: true, data: await service.getOrder(id) });
};
export const updateStatus = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params),
    { status } = statusInput.parse(req.body);
  const order = await service.updateOrderStatus(id, status);
  const io = req.app.get("io");
  const {
    trackingToken: _trackingToken,
    customerEmail: _customerEmail,
    ...eventOrder
  } = order.toObject();
  io?.emit("order:status:updated", eventOrder);
  await notifyCustomer(io, order);
  if (order.status === "PREPARING" || order.status === "READY")
    void sendOrderStatusEmail(order, order.status).catch(() =>
      console.error("Order status email could not be sent."),
    );
  res.json({ success: true, data: eventOrder });
};
