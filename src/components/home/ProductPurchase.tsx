
"use client";

import { useState } from "react";
import type { Product } from "@/types/product";
import {
  getRequiredVariantGroups,
  getSelectableProductVariants,
} from "@/lib/productVariants";
import ProductVariants from "./ProductVariants";
import AddToCartButton from "./AddToCartButton";

interface ProductPurchaseProps {
  product: Product;
}

export default function ProductPurchase({
  product,
}: ProductPurchaseProps) {
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});
  const selectableVariants = getSelectableProductVariants(product.variants);
  const requiredGroups = getRequiredVariantGroups(product.variants);

  const allVariantsSelected = requiredGroups.every(
    (name) => Boolean(selectedVariants[name])
  );

  const canAddToCart =
    product.isAvailable &&
    product.stock > 0 &&
    allVariantsSelected;

  return (
    <div>
      {selectableVariants.length > 0 && (
        <ProductVariants
          variants={selectableVariants}
          onChange={setSelectedVariants}
        />
      )}

      <AddToCartButton
        product={product}
        selectedVariants={selectedVariants}
        disabled={!canAddToCart}
      />
    </div>
  );
}
