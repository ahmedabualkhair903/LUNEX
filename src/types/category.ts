
export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  isFeatured: boolean;
  productCount?: number;
}
