import type { Product, ProductColorId } from "@/types/product";

export const productColorOptions: {
  id: ProductColorId;
  swatch: string;
}[] = [
  { id: "black", swatch: "#171717" },
  { id: "white", swatch: "#ffffff" },
  { id: "blue", swatch: "#2563eb" },
  { id: "navy", swatch: "#1e3a8a" },
  { id: "red", swatch: "#dc2626" },
  { id: "green", swatch: "#16a34a" },
  { id: "olive", swatch: "#65733b" },
  { id: "gray", swatch: "#737373" },
  { id: "brown", swatch: "#8b5e3c" },
  { id: "beige", swatch: "#d8c3a5" },
  { id: "sand", swatch: "#d2b48c" },
  { id: "cream", swatch: "#f5f0e1" },
  { id: "camel", swatch: "#c19a6b" },
  { id: "charcoal", swatch: "#36454f" },
  { id: "sage", swatch: "#9caf88" },
  { id: "khaki", swatch: "#b7a77a" },
  {
    id: "multicolor",
    swatch:
      "conic-gradient(#2563eb, #16a34a, #eab308, #dc2626, #a855f7, #2563eb)",
  },
];

export function isProductColorId(
  value: string | null
): value is ProductColorId {
  return productColorOptions.some((color) => color.id === value);
}

export function hasConfirmedDisplayedColor(
  product: Pick<Product, "availableColors" | "displayedColors">,
  color: ProductColorId
) {
  return (
    product.availableColors?.includes(color) === true &&
    product.displayedColors?.includes(color) === true
  );
}

export function getConfirmedDisplayedColors(
  products: Pick<Product, "availableColors" | "displayedColors">[]
) {
  return productColorOptions
    .map(({ id }) => id)
    .filter((color) =>
      products.some((product) => hasConfirmedDisplayedColor(product, color))
    );
}
