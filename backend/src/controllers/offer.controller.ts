import type { Request, Response } from "express";
import * as service from "../services/offer.service";
import { objectIdParam } from "../validators/catalog.validators";
import {
  offerInput,
  offerQuery,
  offerUpdate,
} from "../validators/offer.validators";

export const list = async (req: Request, res: Response) =>
  res.json({
    success: true,
    data: await service.listOffers(offerQuery.parse(req.query)),
  });
export const get = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params);
  res.json({ success: true, data: await service.getOffer(id) });
};
export const create = async (req: Request, res: Response) =>
  res
    .status(201)
    .json({
      success: true,
      data: await service.createOffer(offerInput.parse(req.body)),
    });
export const update = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params);
  res.json({
    success: true,
    data: await service.updateOffer(id, offerUpdate.parse(req.body)),
  });
};
export const remove = async (req: Request, res: Response) => {
  const { id } = objectIdParam.parse(req.params);
  res.json({ success: true, data: await service.deactivateOffer(id) });
};
