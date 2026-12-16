
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { Product } from "@/types/product";
import type { ProductReview } from "@/types/review";
import { reviewTranslations } from "@/data/reviewTranslations";
import { useTranslation } from "@/hooks/useTranslation";
import styles from "./ProductReviews.module.css";

interface ProductReviewsProps {
  product: Product;
}

const ratingDescriptions: Record<
  number,
  keyof (typeof reviewTranslations)["en"]
> = {
  1: "poor",
  2: "fair",
  3: "good",
  4: "veryGood",
  5: "excellent",
};

function getStorageKey(productId: string) {
  return `lunex-product-reviews-${productId}`;
}

function isValidReview(value: unknown): value is ProductReview {
  if (!value || typeof value !== "object") return false;

  const review = value as ProductReview;

  return (
    typeof review.id === "string" &&
    typeof review.productId === "string" &&
    typeof review.customerName === "string" &&
    typeof review.title === "string" &&
    typeof review.comment === "string" &&
    typeof review.rating === "number" &&
    review.rating >= 1 &&
    review.rating <= 5 &&
    typeof review.createdAt === "string"
  );
}

function getStars(rating: number) {
  return Array.from({ length: 5 }, (_, index) =>
    index < Math.round(rating) ? "★" : "☆"
  );
}

export default function ProductReviews({
  product,
}: ProductReviewsProps) {
  const { language } = useTranslation();
  const labels = reviewTranslations[language];

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [selectedRating, setSelectedRating] = useState(0);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      let loadedReviews: ProductReview[] = [];

      try {
        const savedReviews = localStorage.getItem(
          getStorageKey(product.id)
        );

        if (savedReviews) {
          const parsed: unknown = JSON.parse(savedReviews);

          if (Array.isArray(parsed)) {
            loadedReviews = parsed.filter(
              (review): review is ProductReview =>
                isValidReview(review) &&
                review.productId === product.id
            );
          }
        }
      } catch {
        loadedReviews = [];
      }

      await Promise.resolve();

      if (!cancelled) {
        setReviews(loadedReviews);
        setIsLoaded(true);
      }
    }

    void loadReviews();

    return () => {
      cancelled = true;
    };
  }, [product.id]);

  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(
        getStorageKey(product.id),
        JSON.stringify(reviews)
      );
    } catch {
      // The review remains available in the current page session.
    }
  }, [reviews, product.id, isLoaded]);

  const sortedReviews = useMemo(
    () =>
      [...reviews].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      ),
    [reviews]
  );

  const totalReviews = product.reviewsCount + reviews.length;

  const averageRating =
    totalReviews > 0
      ? (
          (product.rating * product.reviewsCount +
            reviews.reduce((sum, review) => sum + review.rating, 0)) /
          totalReviews
        )
      : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((review) => review.rating === rating).length,
  }));

  const localeMap: Record<string, string> = {
    ar: "ar-EG",
    en: "en-US",
    fr: "fr-FR",
    es: "es-ES",
    de: "de-DE",
    tr: "tr-TR",
    zh: "zh-CN",
    ja: "ja-JP",
    pt: "pt-PT",
  };

  function formatDate(date: string) {
    try {
      return new Intl.DateTimeFormat(localeMap[language] ?? "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(new Date(date));
    } catch {
      return date;
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess(false);

    if (!customerName.trim()) {
      setError(labels.nameRequired);
      return;
    }

    if (!selectedRating) {
      setError(labels.ratingRequired);
      return;
    }

    if (!title.trim()) {
      setError(labels.titleRequired);
      return;
    }

    if (!comment.trim()) {
      setError(labels.commentRequired);
      return;
    }

    if (comment.trim().length < 10) {
      setError(labels.commentTooShort);
      return;
    }

    const newReview: ProductReview = {
      id:
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      productId: product.id,
      customerName: customerName.trim(),
      title: title.trim(),
      comment: comment.trim(),
      rating: selectedRating,
      createdAt: new Date().toISOString(),
    };

    setReviews((current) => [...current, newReview]);

    setCustomerName("");
    setTitle("");
    setComment("");
    setSelectedRating(0);
    setError("");
    setSuccess(true);
  }

  const direction = language === "ar" ? "rtl" : "ltr";

  return (
    <section
      id="reviews"
      className={styles.section}
      dir={direction}
      aria-labelledby="reviews-heading"
    >
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>
            {labels.sectionEyebrow}
          </span>

          <h2 id="reviews-heading">
            {labels.sectionTitle}
          </h2>

          <p>{labels.sectionDescription}</p>
        </div>

        <a href="#review-form" className={styles.writeLink}>
          <span>＋</span>
          {labels.writeReview}
        </a>
      </div>

      <div className={styles.overview}>
        <div className={styles.averageCard}>
          <span className={styles.averageLabel}>
            {labels.averageRating}
          </span>

          <strong className={styles.averageNumber}>
            {averageRating.toFixed(1)}
          </strong>

          <div
            className={styles.averageStars}
            aria-label={`${averageRating.toFixed(1)} / 5`}
          >
            {getStars(averageRating).map((star, index) => (
              <span key={index}>{star}</span>
            ))}
          </div>

          <span className={styles.reviewCount}>
            {labels.basedOn} {totalReviews} {labels.reviews}
          </span>
        </div>

        <div className={styles.distribution}>
          <h3>{labels.ratingDistribution}</h3>

          {ratingDistribution.map(({ rating, count }) => {
            const percentage =
              reviews.length > 0
                ? (count / reviews.length) * 100
                : 0;

            return (
              <div className={styles.ratingRow} key={rating}>
                <span className={styles.ratingNumber}>
                  {rating}
                  <span>★</span>
                </span>

                <div
                  className={styles.progressTrack}
                  role="progressbar"
                  aria-label={`${rating} stars`}
                  aria-valuenow={Math.round(percentage)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span
                    className={styles.progressValue}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className={styles.ratingCount}>
                  {count}
                </span>
              </div>
            );
          })}

          <small className={styles.distributionNote}>
            {labels.localReview}
          </small>
        </div>
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.reviewsColumn}>
          <div className={styles.reviewsHeader}>
            <h3>{labels.customerReviews}</h3>

            <span className={styles.totalBadge}>
              {reviews.length}
            </span>
          </div>

          {!isLoaded ? (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>✦</span>
              <p>{labels.submitting}</p>
            </div>
          ) : sortedReviews.length === 0 ? (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>✧</span>
              <h4>{labels.noReviews}</h4>
              <p>{labels.noReviewsDescription}</p>
            </div>
          ) : (
            <div className={styles.reviewList}>
              {sortedReviews.map((review) => (
                <article
                  className={styles.reviewCard}
                  key={review.id}
                >
                  <div className={styles.reviewTop}>
                    <div className={styles.customer}>
                      <span className={styles.avatar}>
                        {review.customerName.charAt(0).toUpperCase()}
                      </span>

                      <div>
                        <strong>{review.customerName}</strong>
                        <time dateTime={review.createdAt}>
                          {formatDate(review.createdAt)}
                        </time>
                      </div>
                    </div>

                    <span className={styles.localTag}>
                      {labels.localReview}
                    </span>
                  </div>

                  <div className={styles.reviewStars}>
                    {getStars(review.rating).map((star, index) => (
                      <span key={index}>{star}</span>
                    ))}
                  </div>

                  <h4>{review.title}</h4>

                  <p className={styles.reviewComment}>
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className={styles.formCard} id="review-form">
          <div className={styles.formHeading}>
            <span className={styles.formIcon}>✎</span>

            <div>
              <h3>{labels.writeReview}</h3>
              <p>{labels.sectionDescription}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="review-name">
                {labels.yourName}
              </label>

              <input
                id="review-name"
                type="text"
                value={customerName}
                onChange={(event) =>
                  setCustomerName(event.target.value)
                }
                placeholder={labels.namePlaceholder}
                maxLength={60}
              />
            </div>

            <div className={styles.field}>
              <label>{labels.ratingLabel}</label>

              <div
                className={styles.ratingPicker}
                role="group"
                aria-label={labels.selectRating}
              >
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    type="button"
                    key={rating}
                    className={
                      rating <= selectedRating
                        ? styles.selectedStar
                        : ""
                    }
                    onClick={() => {
                      setSelectedRating(rating);
                      setError("");
                    }}
                    aria-label={`${rating} ${labels.stars}`}
                    aria-pressed={selectedRating === rating}
                  >
                    ★
                  </button>
                ))}
              </div>

              <span className={styles.ratingHint}>
                {selectedRating > 0
                  ? labels[ratingDescriptions[selectedRating]]
                  : labels.selectRating}
              </span>
            </div>

            <div className={styles.field}>
              <label htmlFor="review-title">
                {labels.reviewTitle}
              </label>

              <input
                id="review-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={labels.titlePlaceholder}
                maxLength={100}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="review-comment">
                {labels.yourReview}
              </label>

              <textarea
                id="review-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder={labels.commentPlaceholder}
                rows={5}
                maxLength={1000}
              />

              <span className={styles.charCount}>
                {comment.length}/1000
              </span>
            </div>

            {error && (
              <p className={styles.errorMessage} role="alert">
                {error}
              </p>
            )}

            {success && (
              <div className={styles.successMessage} role="status">
                <strong>{labels.thankYou}</strong>
                <span>{labels.reviewSaved}</span>
              </div>
            )}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={!isLoaded}
            >
              {labels.submitReview}
              <span>←</span>
            </button>
          </form>

          <div className={styles.localNotice}>
            <span>ⓘ</span>
            <p>{labels.localNotice}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
