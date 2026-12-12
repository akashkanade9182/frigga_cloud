import Category from "../models/Category";
import Product from "../models/Product";
import { ApiError } from "../utils/ApiError";

async function ensureCategory(id: string) {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, "Category not found");
  if (!category.isActive) throw new ApiError(400, "Category is inactive");
}
export async function createProduct(data: Record<string, any>) {
  await ensureCategory(data.category);
  return Product.create(data);
}
export async function listProducts(query: {
  search?: string;
  category?: string;
  isAvailable?: string;
  page: number;
  limit: number;
}) {
  const filter: Record<string, unknown> = {};
  if (query.search) filter.name = { $regex: query.search, $options: "i" };
  if (query.category) filter.category = query.category;
  if (query.isAvailable !== undefined)
    filter.isAvailable = query.isAvailable === "true";
  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate("category")
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
    Product.countDocuments(filter),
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
export async function getProduct(id: string) {
  const item = await Product.findById(id).populate("category");
  if (!item) throw new ApiError(404, "Product not found");
  return item;
}
export async function updateProduct(id: string, data: Record<string, any>) {
  if (data.category) await ensureCategory(data.category);
  const item = await Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate("category");
  if (!item) throw new ApiError(404, "Product not found");
  return item;
}
export async function deleteProduct(id: string) {
  const item = await Product.findByIdAndUpdate(
    id,
    { isAvailable: false },
    { new: true },
  ).populate("category");
  if (!item) throw new ApiError(404, "Product not found");
  return item;
}
