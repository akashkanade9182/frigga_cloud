export interface Category {
  _id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}
export interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category: Category | string;
  imageUrl?: string;
  isAvailable: boolean;
  createdAt?: string;
  updatedAt?: string;
}
export interface ProductInput {
  name: string;
  description?: string;
  price: number;
  category: string;
  imageUrl?: string;
  isAvailable?: boolean;
}
export interface CategoryInput {
  name: string;
  description?: string;
}
export interface ProductList {
  items: Product[];
  pagination: { page: number; limit: number; total: number; pages: number };
}
