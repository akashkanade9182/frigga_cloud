import Category from "../models/Category";
import { ApiError } from "../utils/ApiError";

export async function createCategory(data: {
  name: string;
  description?: string;
}) {
  if (await Category.exists({ name: data.name }))
    throw new ApiError(409, "Category name already exists");
  return Category.create(data);
}
export async function listCategories() {
  return Category.find({ isActive: true }).sort({ name: 1 });
}
export async function getCategory(id: string) {
  const item = await Category.findById(id);
  if (!item) throw new ApiError(404, "Category not found");
  return item;
}
export async function updateCategory(
  id: string,
  data: Record<string, unknown>,
) {
  const item = await Category.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new ApiError(404, "Category not found");
  return item;
}
export async function deleteCategory(id: string) {
  const item = await Category.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true },
  );
  if (!item) throw new ApiError(404, "Category not found");
  return item;
}
