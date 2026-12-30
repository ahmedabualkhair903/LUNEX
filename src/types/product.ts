export type ProductColorId =
  | "black"
  | "white"
  | "blue"
  | "navy"
  | "red"
  | "green"
  | "olive"
  | "gray"
  | "brown"
  | "beige"
  | "sand"
  | "cream"
  | "camel"
  | "charcoal"
  | "sage"
  | "khaki"
  | "multicolor";

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  value: string;
  available: boolean;
}

export interface ProductSpecification {
  name: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;

  price: number;
  originalPrice?: number;
  currency: "USD";

  images: ProductImage[];

  categoryId: string;
  availableColors?: ProductColorId[];
  displayedColors?: ProductColorId[];
  brand?: string;

  rating: number;
  reviewsCount: number;

  stock: number;
  isAvailable: boolean;
  /** True when an admin has manually disabled this product. */
  isManuallyDisabled?: boolean;

  variants?: ProductVariant[];
  specifications?: ProductSpecification[];

  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;

  discountPercentage?: number;

  createdAt: string;
  updatedAt: string;
}