
"use client";

import { useState } from "react";
import Image from "next/image";
import type { Product } from "@/types/product";
import { getProductTranslation } from "@/data/productTranslations";
import { useTranslation } from "@/hooks/useTranslation";
import WishlistButton from "./WishlistButton";
import styles from "./ProductGallery.module.css";

interface ProductGalleryProps {
  product: Product;
}

export default function ProductGallery({ product }: ProductGalleryProps) {
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const { t, language } = useTranslation();

  const images = product.images;
  const productName = getProductTranslation(product, language).name;

  if (!images.length) return null;

  const activeImage =
    images.find((image) => image.id === selectedImageId) ?? images[0];

  return (
    <div className={styles.gallery}>
      <div className={styles.mainImage}>
        <Image
          src={activeImage.url}
          alt={productName}
          fill
          unoptimized
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
        />

        <WishlistButton product={product} />
      </div>

      {images.length > 1 && (
        <div className={styles.thumbnails}>
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              className={`${styles.thumbnail} ${
                activeImage.id === image.id ? styles.active : ""
              }`}
              onClick={() => setSelectedImageId(image.id)}
              aria-label={`${t.showImage} ${index + 1}`}
              aria-pressed={activeImage.id === image.id}
            >
              <Image
                src={image.url}
                alt={productName}
                fill
                unoptimized
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
