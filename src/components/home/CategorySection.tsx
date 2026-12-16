
"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

import {
  categories,
  getCategoryTranslation,
} from "@/data/categories";

import { useTranslation } from "@/hooks/useTranslation";
import { useAppSelector } from "@/store/hooks";
import { selectLanguage } from "@/features/settings/settingsSlice";

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export default function CategorySection() {
  const language = useAppSelector(selectLanguage);
  const { t } = useTranslation();

  const isMounted = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const isRTL = language === "ar";

  const renderCategoryCard = (
    category: (typeof categories)[number]
  ) => {
    const translation = getCategoryTranslation(
      category.slug,
      language
    );

    return (
      <Link
        href={`/categories/${category.slug}`}
        className="category-card"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <Image
          src={category.image}
          alt={translation.name}
          fill
          sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 25vw"
          priority={category.id === "cat-1"}
          className="category-card-image"
        />

        <div className="category-card-overlay" aria-hidden="true" />

        <div className="category-card-content">
          <h3>{translation.name}</h3>
          <p>{translation.description}</p>

          <span className="category-card-arrow" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d={
                  isRTL
                    ? "M5 12H19M12 5L19 12L12 19"
                    : "M19 12H5M12 5L5 12L12 19"
                }
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </Link>
    );
  };

  return (
    <section
      className="category-section"
      aria-label={t.shopByCategory}
    >
      {isMounted ? (
        <Swiper
          modules={[Autoplay, Navigation]}
          dir="rtl"
          navigation={{ addIcons: false }}
          loop
          speed={800}
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          spaceBetween={18}
          slidesPerView={1.15}
          breakpoints={{
            480: { slidesPerView: 1.5, spaceBetween: 16 },
            640: { slidesPerView: 2, spaceBetween: 18 },
            900: { slidesPerView: 3, spaceBetween: 20 },
            1200: { slidesPerView: 4, spaceBetween: 22 },
          }}
          className="category-swiper"
        >
          {categories.map((category) => (
            <SwiperSlide key={category.id}>
              {renderCategoryCard(category)}
            </SwiperSlide>
          ))}
        </Swiper>
      ) : (
        <div className="category-swiper" aria-hidden="true" />
      )}

      <style jsx global>{`
        .category-section {
          position: relative;
          width: 100vw;
          margin-inline: calc(50% - 50vw);
          padding: 18px 0;
          overflow: hidden;
          background: #f7f9fc;
        }

        .category-section .category-swiper {
          width: 100%;
          height: 390px !important;
          padding: 0 42px;
          box-sizing: border-box;
        }

        .category-section .category-swiper .swiper-wrapper,
        .category-section .category-swiper .swiper-slide {
          height: 100% !important;
        }

        .category-section .category-card {
          position: relative;
          display: block;
          width: 100%;
          height: 100%;
          overflow: hidden;
          border-radius: 18px;
          background: #17243a;
          text-decoration: none;
          isolation: isolate;
          box-shadow: 0 8px 24px rgba(23, 36, 58, 0.1);
          transition:
            transform 0.35s ease,
            box-shadow 0.35s ease;
        }

        .category-section .category-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 32px rgba(23, 36, 58, 0.18);
        }

        .category-section .category-card-image {
          z-index: -2;
          object-fit: cover;
          transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .category-section .category-card:hover .category-card-image {
          transform: scale(1.08);
        }

        .category-section .category-card-overlay {
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(
            180deg,
            rgba(10, 20, 36, 0.08) 0%,
            rgba(10, 20, 36, 0.02) 35%,
            rgba(10, 20, 36, 0.48) 65%,
            rgba(10, 20, 36, 0.94) 100%
          );
        }

        .category-section .category-card-content {
          position: absolute;
          inset-inline: 0;
          bottom: 0;
          padding: 28px 24px;
          color: #ffffff;
          text-align: start;
          pointer-events: none;
        }

        .category-section .category-card-content h3 {
          margin: 0;
          color: #ffffff;
          font-size: 27px;
          font-weight: 800;
          line-height: 1.4;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
        }

        .category-section .category-card-content p {
          margin: 9px 0 0;
          color: rgba(255, 255, 255, 0.88);
          font-size: 14px;
          font-weight: 500;
          line-height: 1.8;
          max-width: 95%;
        }

        .category-section .category-card-arrow {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          margin-top: 18px;
          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.14);
          color: #ffffff;
          backdrop-filter: blur(8px);
          transition:
            background 0.3s ease,
            border-color 0.3s ease,
            transform 0.3s ease;
        }

        .category-section .category-card-arrow svg {
          width: 17px;
          height: 17px;
        }

        .category-section .category-card:hover .category-card-arrow {
          background: #f5b942;
          border-color: #f5b942;
          color: #17243a;
          transform: translateX(-3px);
        }

        .category-section .category-swiper .swiper-button-prev,
        .category-section .category-swiper .swiper-button-next {
          width: 40px !important;
          height: 40px !important;
          margin-top: -20px !important;
          top: 50% !important;
          border: 1px solid #e2e7ef;
          border-radius: 50%;
          background: #ffffff;
          color: #17243a;
          box-shadow: 0 4px 14px rgba(23, 36, 58, 0.12);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .category-section .category-swiper .swiper-button-prev {
          left: 8px !important;
          right: auto !important;
        }

        .category-section .category-swiper .swiper-button-next {
          right: 8px !important;
          left: auto !important;
        }

        .category-section .category-swiper .swiper-button-prev::after,
        .category-section .category-swiper .swiper-button-next::after {
          content: "" !important;
          display: block;
          width: 8px;
          height: 8px;
          border-top: 2px solid currentColor;
          border-right: 2px solid currentColor;
          font-size: 0 !important;
        }

        .category-section .category-swiper .swiper-button-prev::after {
          transform: rotate(-135deg);
        }

        .category-section .category-swiper .swiper-button-next::after {
          transform: rotate(45deg);
        }

        .category-section .category-swiper .swiper-button-disabled {
          opacity: 0.35;
          cursor: default;
        }

        @media (max-width: 1023px) {
          .category-section .category-swiper {
            height: 330px !important;
            padding-inline: 38px;
          }

          .category-section .category-card-content {
            padding: 24px 20px;
          }

          .category-section .category-card-content h3 {
            font-size: 24px;
          }
        }

        @media (max-width: 639px) {
          .category-section {
            padding: 7px 0;
          }

          .category-section .category-swiper {
            height: 175px !important;
            padding-inline: 27px;
          }

          .category-section .category-swiper .swiper-slide {
            width: auto;
          }

          .category-section .category-card {
            border-radius: 12px;
          }

          .category-section .category-card-content {
            padding: 12px 13px;
          }

          .category-section .category-card-content h3 {
            font-size: 17px;
            line-height: 1.35;
          }

          .category-section .category-card-content p {
            margin-top: 4px;
            font-size: 11px;
            line-height: 1.5;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }

          .category-section .category-card-arrow {
            display: none;
          }

          .category-section .category-swiper .swiper-button-prev,
          .category-section .category-swiper .swiper-button-next {
            width: 25px !important;
            height: 25px !important;
            margin-top: -12.5px !important;
            box-shadow: 0 2px 8px rgba(23, 36, 58, 0.12);
          }

          .category-section .category-swiper .swiper-button-prev {
            left: 2px !important;
          }

          .category-section .category-swiper .swiper-button-next {
            right: 2px !important;
          }

          .category-section .category-swiper .swiper-button-prev::after,
          .category-section .category-swiper .swiper-button-next::after {
            width: 5px;
            height: 5px;
          }
        }

        @media (max-width: 380px) {
          .category-section .category-swiper {
            height: 155px !important;
            padding-inline: 24px;
          }

          .category-section .category-card-content {
            padding: 10px;
          }

          .category-section .category-card-content h3 {
            font-size: 15px;
          }

          .category-section .category-card-content p {
            font-size: 10px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .category-section .category-card,
          .category-section .category-card-image,
          .category-section .category-card-arrow {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
