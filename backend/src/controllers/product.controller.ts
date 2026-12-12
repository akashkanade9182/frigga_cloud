import type { Request, Response } from "express";
import * as service from "../services/product.service";
import {
  objectIdParam,
  productInput,
  productQuery,
  productUpdate,
} from "../validators/catalog.validators";

export const create = async (req: Request, res: Response) =>
  res
    .status(201)
    .json({
      success: true,
      data: await service.createProduct(productInput.parse(req.body)),
    });
export const list = async (req: Request, res: Response) =>
  res.json({
    success: true,
    data: await service.listProducts(productQuery.parse(req.query)),
  });
export const get = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params);
  res.json({ success: true, data: await service.getProduct(id) });
};
export const update = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params);
  res.json({
    success: true,
    data: await service.updateProduct(id, productUpdate.parse(req.body)),
  });
};
export const remove = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params);
  res.json({ success: true, data: await service.deleteProduct(id) });
};
