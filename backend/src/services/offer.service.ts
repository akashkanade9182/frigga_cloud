import Offer from "../models/Offer";
import { ApiError } from "../utils/ApiError";

export async function listOffers(query: {
  search?: string;
  page: number;
  limit: number;
}) {
  const filter = query.search
    ? { name: { $regex: query.search, $options: "i" } }
    : {};
  const [items, total] = await Promise.all([
    Offer.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
    Offer.countDocuments(filter),
  ]);
  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      pages: Math.ceil(total / query.limit),
    },
  };
}
export async function getOffer(id: string) {
  const offer = await Offer.findById(id);
  if (!offer) throw new ApiError(404, "Offer not found");
  return offer;
}
export async function createOffer(data: Record<string, unknown>) {
  return Offer.create(data);
}
export async function updateOffer(id: string, data: Record<string, unknown>) {
  const current = await Offer.findById(id);
  if (!current) throw new ApiError(404, "Offer not found");
  const start = data.startDate ?? current.startDate,
    end = data.endDate ?? current.endDate,
    type = data.discountType ?? current.discountType,
    value = data.discountValue ?? current.discountValue;
  if (new Date(end as string | Date) <= new Date(start as string | Date))
    throw new ApiError(400, "End date must be after start date");
  if (type === "PERCENTAGE" && Number(value) > 100)
    throw new ApiError(400, "Percentage discount cannot exceed 100");
  return Offer.findByIdAndUpdate(id, data, { new: true, runValidators: true });
}
export async function deactivateOffer(id: string) {
  const offer = await Offer.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true },
  );
  if (!offer) throw new ApiError(404, "Offer not found");
  return offer;
}
