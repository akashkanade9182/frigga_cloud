export type DiscountType = "PERCENTAGE" | "FIXED";
export interface Offer {
  _id: string;
  name: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minimumOrderAmount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}
export interface OfferInput {
  name: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minimumOrderAmount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}
export interface OfferPage {
  items: Offer[];
  pagination: { page: number; limit: number; total: number; pages: number };
}
