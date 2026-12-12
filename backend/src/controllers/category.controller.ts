import type { Request, Response } from "express";
import * as service from "../services/category.service";
import {
  categoryInput,
  categoryUpdate,
  objectIdParam,
} from "../validators/catalog.validators";

export const create = async (req: Request, res: Response) =>
  res
    .status(201)
    .json({
      success: true,
      data: await service.createCategory(categoryInput.parse(req.body)),
    });
export const list = async (_req: Request, res: Response) =>
  res.json({ success: true, data: await service.listCategories() });
export const get = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params);
  res.json({ success: true, data: await service.getCategory(id) });
};
export const update = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params);
  res.json({
    success: true,
    data: await service.updateCategory(id, categoryUpdate.parse(req.body)),
  });
};
export const remove = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params);
  res.json({ success: true, data: await service.deleteCategory(id) });
};
