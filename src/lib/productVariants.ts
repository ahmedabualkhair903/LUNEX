import type { ProductVariant } from "@/types/product";

const colorVariantNames = new Set(["اللون", "color", "colour"]);

export function getSelectableProductVariants(
  variants: ProductVariant[] = []
) {
  return variants.filter(
    (variant) =>
      !colorVariantNames.has(variant.name.trim().toLowerCase())
  );
}

export function getRequiredVariantGroups(
  variants: ProductVariant[] = []
) {
  return [...new Set(getSelectableProductVariants(variants).map(
    (variant) => variant.name
  ))];
}

export function getTranslatedVariantName(name: string, sizeLabel: string) {
  return ["المقاس", "size"].includes(name.trim().toLowerCase())
    ? sizeLabel
    : name;
}
