
"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Package,
  Plus,
  Eye,
  AlertTriangle,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  Check,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

import { products as initialProducts } from "@/data/products";
import {
  addProduct,
  deleteProduct,
  selectProducts,
  setProductAvailability,
  updateProduct,
} from "@/features/products/productsSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCategories } from "@/features/categories/categoriesSlice";
import type { Product } from "@/types/product";

import styles from "./Products.module.css";

interface ProductForm {
  name: string;
  description: string;
  price: string;
  originalPrice: string;
  categoryId: string;
  brand: string;
  stock: string;
  imageUrl: string;
  imageAlt: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
}

const emptyForm: ProductForm = {
  name: "",
  description: "",
  price: "",
  originalPrice: "",
  categoryId: "",
  brand: "",
  stock: "0",
  imageUrl: "",
  imageAlt: "",
  isAvailable: true,
  isFeatured: false,
  isBestSeller: false,
  isNewArrival: false,
};

function createSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

function createProductId() {
  return `prod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function AdminProductsPage() {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const categories = useAppSelector(selectCategories);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [formError, setFormError] = useState("");

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.id.toLowerCase().includes(normalizedSearch) ||
        (product.brand ?? "").toLowerCase().includes(normalizedSearch);

      const matchesCategory =
        categoryFilter === "all" ||
        product.categoryId === categoryFilter;

      const matchesAvailability =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && product.isAvailable) ||
        (availabilityFilter === "unavailable" && !product.isAvailable);

      return matchesSearch && matchesCategory && matchesAvailability;
    });
  }, [products, search, categoryFilter, availabilityFilter]);

  const lowStockCount = products.filter(
    (product) => product.stock > 0 && product.stock <= 5
  ).length;

  const unavailableCount = products.filter(
    (product) => !product.isAvailable
  ).length;

  function openAddForm() {
    setEditingProduct(null);
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id ?? "",
    });
    setFormError("");
    setIsFormOpen(true);
  }

  function openEditForm(product: Product) {
    setEditingProduct(product);

    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      originalPrice: product.originalPrice
        ? String(product.originalPrice)
        : "",
      categoryId: product.categoryId,
      brand: product.brand ?? "",
      stock: String(product.stock),
      imageUrl: product.images[0]?.url ?? "",
      imageAlt: product.images[0]?.alt ?? product.name,
      isAvailable: !product.isManuallyDisabled,
      isFeatured: Boolean(product.isFeatured),
      isBestSeller: Boolean(product.isBestSeller),
      isNewArrival: Boolean(product.isNewArrival),
    });

    setFormError("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingProduct(null);
    setFormError("");
  }

  function updateForm<K extends keyof ProductForm>(
    key: K,
    value: ProductForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const name = form.name.trim();
    const description = form.description.trim();
    const price = Number(form.price);
    const originalPrice = form.originalPrice.trim()
      ? Number(form.originalPrice)
      : undefined;
    const stock = Number(form.stock);

    if (!name || !description || !form.categoryId) {
      setFormError("من فضلك أكمل اسم المنتج والوصف والقسم.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setFormError("أدخل سعرًا صحيحًا أكبر من صفر.");
      return;
    }

    if (
      originalPrice !== undefined &&
      (!Number.isFinite(originalPrice) || originalPrice <= price)
    ) {
      setFormError("السعر قبل الخصم يجب أن يكون أكبر من السعر الحالي.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError("المخزون يجب أن يكون رقمًا صحيحًا ولا يقل عن صفر.");
      return;
    }

    if (form.imageUrl.trim()) {
      try {
        const imageUrl = new URL(form.imageUrl.trim());

        if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:") {
          throw new Error("Invalid image protocol");
        }
      } catch {
        setFormError(
          "رابط الصورة غير صحيح. استخدم رابطًا يبدأ بـ http أو https."
        );
        return;
      }
    }

    const now = new Date().toISOString();
    const productId = editingProduct?.id ?? createProductId();
    const imageUrl = form.imageUrl.trim();

    const originalProduct = initialProducts.find(
      (item) => item.id === productId
    );

    const productSlug = editingProduct
      ? originalProduct?.slug ?? editingProduct.slug
      : `${createSlug(name) || "product"}-${productId}`;

    const images = imageUrl
      ? [
          {
            id: editingProduct?.images[0]?.id ?? `${productId}-image-1`,
            url: imageUrl,
            alt: form.imageAlt.trim() || name,
          },
          ...(editingProduct?.images.slice(1) ?? []),
        ]
      : editingProduct?.images ?? [];

    const product: Product = {
      ...(editingProduct ?? {}),
      id: productId,
      slug: productSlug,
      name,
      description,
      price,
      originalPrice,
      currency: "USD",
      images,
      categoryId: form.categoryId,
      brand: form.brand.trim() || undefined,
      rating: editingProduct?.rating ?? 0,
      reviewsCount: editingProduct?.reviewsCount ?? 0,
      stock,
      isAvailable: form.isAvailable && stock > 0,
      isManuallyDisabled: !form.isAvailable,
      isFeatured: form.isFeatured,
      isBestSeller: form.isBestSeller,
      isNewArrival: form.isNewArrival,
      discountPercentage:
        originalPrice !== undefined
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : undefined,
      createdAt: editingProduct?.createdAt ?? now,
      updatedAt: now,
    };

    if (editingProduct) {
      dispatch(updateProduct(product));
    } else {
      dispatch(addProduct(product));
    }

    closeForm();
  }

  function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف المنتج "${product.name}"؟ لا يمكن التراجع عن هذا الإجراء.`
    );

    if (confirmed) {
      dispatch(deleteProduct(product.id));
    }
  }

  function handleAvailabilityToggle(product: Product) {
    const nextAvailability = !product.isAvailable;

    if (nextAvailability && product.stock <= 0) {
      window.alert("لا يمكن إتاحة منتج لا يوجد منه مخزون.");
      return;
    }

    dispatch(
      setProductAvailability({
        id: product.id,
        isAvailable: nextAvailability,
        updatedAt: new Date().toISOString(),
      })
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>إدارة المتجر</span>
          <h1>المنتجات</h1>
          <p>إضافة المنتجات وتعديلها ومتابعة المخزون والتوافر.</p>
        </div>

        <div className={styles.headingActions}>
          <Link href="/products" className={styles.storeButton}>
            <Eye size={18} />
            عرض المتجر
          </Link>

          <button
            type="button"
            className={styles.addButton}
            onClick={openAddForm}
          >
            <Plus size={18} />
            إضافة منتج
          </button>
        </div>
      </div>

      <section className={styles.stats}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Package size={21} />
          </div>
          <span>إجمالي المنتجات</span>
          <strong>{products.length}</strong>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <AlertTriangle size={21} />
          </div>
          <span>مخزون منخفض</span>
          <strong>{lowStockCount}</strong>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Package size={21} />
          </div>
          <span>غير متاح</span>
          <strong>{unavailableCount}</strong>
        </article>
      </section>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Search size={19} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث باسم المنتج أو رقمه أو العلامة التجارية..."
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="تصفية حسب القسم"
          >
            <option value="all">كل الأقسام</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={availabilityFilter}
            onChange={(event) => setAvailabilityFilter(event.target.value)}
            aria-label="تصفية حسب التوافر"
          >
            <option value="all">كل الحالات</option>
            <option value="available">متاح</option>
            <option value="unavailable">غير متاح</option>
          </select>
        </div>

        <div className={styles.tableHeader}>
          <div>
            <h2>قائمة المنتجات</h2>
            <p>{filteredProducts.length} منتج</p>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>المنتج</th>
                <th>القسم</th>
                <th>السعر</th>
                <th>المخزون</th>
                <th>التقييم</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const category = categories.find(
                  (item) => item.id === product.categoryId
                );

                return (
                  <tr key={product.id}>
                    <td>
                      <div className={styles.productCell}>
                        {product.images[0]?.url ? (
                          <Image
                            src={product.images[0].url}
                            alt={product.images[0].alt || product.name}
                            width={52}
                            height={52}
                            className={styles.productImage}
                            unoptimized
                          />
                        ) : (
                          <div className={styles.imagePlaceholder}>
                            <Package size={22} />
                          </div>
                        )}

                        <div className={styles.productInfo}>
                          <strong>{product.name}</strong>
                          <span>{product.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>{category?.name ?? "غير محدد"}</td>

                    <td className={styles.price}>
                      ${product.price.toFixed(2)}
                    </td>

                    <td>
                      <span
                        className={
                          product.stock <= 5
                            ? styles.lowStock
                            : styles.stock
                        }
                      >
                        {product.stock}
                      </span>
                    </td>

                    <td>
                      <span className={styles.rating}>
                        ★ {product.rating.toFixed(1)}
                      </span>
                      <small className={styles.reviews}>
                        ({product.reviewsCount})
                      </small>
                    </td>

                    <td>
                      <span
                        className={
                          product.isAvailable
                            ? styles.available
                            : styles.unavailable
                        }
                      >
                        {product.isAvailable ? "متاح" : "غير متاح"}
                      </span>
                    </td>

                    <td>
                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          className={styles.editAction}
                          onClick={() => openEditForm(product)}
                          aria-label={`تعديل ${product.name}`}
                          title="تعديل المنتج"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className={styles.toggleAction}
                          onClick={() => handleAvailabilityToggle(product)}
                          aria-label="تغيير حالة المنتج"
                          title={product.isAvailable ? "إيقاف المنتج" : "إتاحة المنتج"}
                        >
                          {product.isAvailable ? (
                            <ToggleRight size={19} />
                          ) : (
                            <ToggleLeft size={19} />
                          )}
                        </button>

                        <button
                          type="button"
                          className={styles.deleteAction}
                          onClick={() => handleDelete(product)}
                          aria-label={`حذف ${product.name}`}
                          title="حذف المنتج"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className={styles.empty}>
                    لا توجد منتجات تطابق البحث.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isFormOpen && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>إدارة المنتجات</span>
                <h2 id="product-form-title">
                  {editingProduct ? "تعديل المنتج" : "إضافة منتج جديد"}
                </h2>
                <p>
                  {editingProduct
                    ? "عدّل بيانات المنتج ثم احفظ التغييرات."
                    : "أدخل بيانات المنتج لإضافته إلى كتالوج المتجر."}
                </p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={closeForm}
                aria-label="إغلاق النافذة"
              >
                <X size={20} />
              </button>
            </div>

            <form className={styles.productForm} onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span>اسم المنتج *</span>
                  <input
                    value={form.name}
                    onChange={(event) => updateForm("name", event.target.value)}
                    placeholder="مثال: تيشيرت رجالي"
                    required
                  />
                </label>

                <label className={styles.field}>
                  <span>العلامة التجارية</span>
                  <input
                    value={form.brand}
                    onChange={(event) => updateForm("brand", event.target.value)}
                    placeholder="اسم العلامة التجارية"
                  />
                </label>

                <label className={`${styles.field} ${styles.fullField}`}>
                  <span>وصف المنتج *</span>
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      updateForm("description", event.target.value)
                    }
                    placeholder="اكتب وصفًا واضحًا للمنتج..."
                    rows={4}
                    required
                  />
                </label>

                <label className={styles.field}>
                  <span>السعر بالدولار *</span>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={(event) => updateForm("price", event.target.value)}
                    placeholder="0.00"
                    required
                  />
                </label>

                <label className={styles.field}>
                  <span>السعر قبل الخصم</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.originalPrice}
                    onChange={(event) =>
                      updateForm("originalPrice", event.target.value)
                    }
                    placeholder="اختياري"
                  />
                </label>

                <label className={styles.field}>
                  <span>القسم *</span>
                  <select
                    value={form.categoryId}
                    onChange={(event) =>
                      updateForm("categoryId", event.target.value)
                    }
                    required
                  >
                    <option value="" disabled>
                      اختر القسم
                    </option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span>كمية المخزون *</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(event) => updateForm("stock", event.target.value)}
                    required
                  />
                </label>

                <label className={`${styles.field} ${styles.fullField}`}>
                  <span>رابط صورة المنتج</span>
                  <div className={styles.imageInput}>
                    <ImagePlus size={18} />
                    <input
                      type="url"
                      value={form.imageUrl}
                      onChange={(event) =>
                        updateForm("imageUrl", event.target.value)
                      }
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                  <small>اتركه فارغًا للاحتفاظ بالصور الحالية عند التعديل.</small>
                </label>

                <label className={`${styles.field} ${styles.fullField}`}>
                  <span>النص البديل للصورة</span>
                  <input
                    value={form.imageAlt}
                    onChange={(event) =>
                      updateForm("imageAlt", event.target.value)
                    }
                    placeholder="وصف مختصر للصورة"
                  />
                </label>
              </div>

              <div className={styles.optionsGroup}>
                <span className={styles.optionsTitle}>خيارات ظهور المنتج</span>

                <label className={styles.checkOption}>
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(event) =>
                      updateForm("isAvailable", event.target.checked)
                    }
                  />
                  <span>المنتج متاح للبيع</span>
                </label>

                <label className={styles.checkOption}>
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(event) =>
                      updateForm("isFeatured", event.target.checked)
                    }
                  />
                  <span>منتج مميز</span>
                </label>

                <label className={styles.checkOption}>
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(event) =>
                      updateForm("isBestSeller", event.target.checked)
                    }
                  />
                  <span>الأكثر مبيعًا</span>
                </label>

                <label className={styles.checkOption}>
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(event) =>
                      updateForm("isNewArrival", event.target.checked)
                    }
                  />
                  <span>وصل حديثًا</span>
                </label>
              </div>

              {formError && (
                <p className={styles.formError} role="alert">
                  {formError}
                </p>
              )}

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeForm}
                >
                  إلغاء
                </button>

                <button type="submit" className={styles.saveButton}>
                  <Check size={17} />
                  {editingProduct ? "حفظ التعديلات" : "إضافة المنتج"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
