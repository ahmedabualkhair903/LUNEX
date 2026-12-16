
"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Search,
  Tags,
  Package,
  Star,
  Plus,
  Pencil,
  Trash2,
  X,
  Image as ImageIcon,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  selectCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryFeatured,
} from "@/features/categories/categoriesSlice";

import { selectProducts } from "@/features/products/productsSlice";

import type { Category } from "@/types/category";

import styles from "./Categories.module.css";

interface CategoryForm {
  name: string;
  description: string;
  image: string;
}

const emptyForm: CategoryForm = {
  name: "",
  description: "",
  image: "",
};

export default function AdminCategoriesPage() {
  const dispatch = useAppDispatch();

  const categories = useAppSelector(selectCategories);
  const products = useAppSelector(selectProducts);

  const [search, setSearch] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);

  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [formError, setFormError] = useState("");

  const categoryStats = useMemo(() => {
    return categories.map((category) => {
      const categoryProducts = products.filter(
        (product) => product.categoryId === category.id
      );

      return {
        ...category,
        actualProductCount: categoryProducts.length,
        availableCount: categoryProducts.filter(
          (product) => product.isAvailable && product.stock > 0
        ).length,
      };
    });
  }, [categories, products]);

  const filteredCategories = useMemo(() => {
    return categoryStats.filter((category) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        category.name.toLowerCase().includes(searchValue) ||
        category.slug.toLowerCase().includes(searchValue);

      const matchesFeatured =
        featuredFilter === "all" ||
        (featuredFilter === "featured" && category.isFeatured) ||
        (featuredFilter === "normal" && !category.isFeatured);

      return matchesSearch && matchesFeatured;
    });
  }, [categoryStats, search, featuredFilter]);

  const totalProducts = products.length;

  const featuredCount = categories.filter(
    (category) => category.isFeatured
  ).length;

  function openAddModal() {
    setEditingCategory(null);
    setForm(emptyForm);
    setFormError("");
    setIsModalOpen(true);
  }

  function openEditModal(category: Category) {
    setEditingCategory(category);

    setForm({
      name: category.name,
      description: category.description,
      image: category.image,
    });

    setFormError("");
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingCategory(null);
    setForm(emptyForm);
    setFormError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = form.name.trim();
    const description = form.description.trim();
    const image = form.image.trim();

    if (!name || !description || !image) {
      setFormError("يرجى إدخال جميع البيانات المطلوبة.");
      return;
    }

    const duplicateName = categories.some(
      (category) =>
        category.name.trim().toLowerCase() === name.toLowerCase() &&
        category.id !== editingCategory?.id
    );

    if (duplicateName) {
      setFormError("يوجد تصنيف آخر بنفس الاسم.");
      return;
    }

    if (editingCategory) {
      dispatch(
        updateCategory({
          ...editingCategory,
          name,
          description,
          image,
        })
      );
    } else {
      const id = `cat-${Date.now()}`;

      const newCategory: Category = {
        id,
        slug: `category-${Date.now()}`,
        name,
        description,
        image,
        isFeatured: false,
      };

      dispatch(addCategory(newCategory));
    }

    closeModal();
  }

  function handleDelete(category: Category) {
    const categoryProducts = products.filter(
      (product) => product.categoryId === category.id
    );

    if (categoryProducts.length > 0) {
      window.alert(
        `لا يمكن حذف هذا التصنيف لأنه مرتبط بـ ${categoryProducts.length} منتج. انقل المنتجات إلى تصنيف آخر أولاً.`
      );
      return;
    }

    const confirmed = window.confirm(
      `هل أنت متأكد من حذف تصنيف "${category.name}"؟`
    );

    if (confirmed) {
      dispatch(deleteCategory(category.id));
    }
  }

  function handleToggleFeatured(category: Category) {
    dispatch(toggleCategoryFeatured(category.id));
  }

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>إدارة المتجر</span>
          <h1>الأقسام</h1>
          <p>
            إدارة تصنيفات المتجر وإضافة أقسام جديدة والتحكم في ظهورها.
          </p>
        </div>

        <button
          type="button"
          className={styles.addButton}
          onClick={openAddModal}
        >
          <Plus size={18} />
          إضافة قسم
        </button>
      </header>

      <section className={styles.stats}>
        <article className={styles.statCard}>
          <div className={styles.icon}>
            <Tags size={21} />
          </div>
          <span>إجمالي الأقسام</span>
          <strong>{categories.length}</strong>
        </article>

        <article className={styles.statCard}>
          <div className={styles.icon}>
            <Package size={21} />
          </div>
          <span>إجمالي المنتجات</span>
          <strong>{totalProducts}</strong>
        </article>

        <article className={styles.statCard}>
          <div className={styles.icon}>
            <Star size={21} />
          </div>
          <span>الأقسام المميزة</span>
          <strong>{featuredCount}</strong>
        </article>
      </section>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Search size={19} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث عن قسم..."
            />
          </div>

          <select
            value={featuredFilter}
            onChange={(event) => setFeaturedFilter(event.target.value)}
            aria-label="تصفية الأقسام"
          >
            <option value="all">كل الأقسام</option>
            <option value="featured">الأقسام المميزة</option>
            <option value="normal">الأقسام العادية</option>
          </select>
        </div>

        <div className={styles.grid}>
          {filteredCategories.map((category) => (
            <article
              className={styles.categoryCard}
              key={category.id}
            >
              <div className={styles.cardTop}>
                <div className={styles.categoryIcon}>
                  <Tags size={23} />
                </div>

                {category.isFeatured && (
                  <span className={styles.featured}>
                    <Star size={13} />
                    مميز
                  </span>
                )}
              </div>

              <h2>{category.name}</h2>

              <p>{category.description}</p>

              <div className={styles.cardFooter}>
                <div>
                  <strong>{category.actualProductCount}</strong>
                  <span>منتج</span>
                </div>

                <div>
                  <strong>{category.availableCount}</strong>
                  <span>متاح</span>
                </div>
              </div>

              <span className={styles.slug}>
                {category.slug}
              </span>

              <div className={styles.cardActions}>
                <button
                  type="button"
                  className={styles.editButton}
                  onClick={() => openEditModal(category)}
                >
                  <Pencil size={15} />
                  تعديل
                </button>

                <button
                  type="button"
                  className={styles.featureButton}
                  onClick={() => handleToggleFeatured(category)}
                >
                  <Star size={15} />
                  {category.isFeatured ? "إلغاء التمييز" : "تمييز"}
                </button>

                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() => handleDelete(category)}
                  aria-label={`حذف ${category.name}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}

          {filteredCategories.length === 0 && (
            <div className={styles.empty}>
              لا توجد أقسام مطابقة للبحث.
            </div>
          )}
        </div>
      </section>

      {isModalOpen && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <h2 id="category-modal-title">
                  {editingCategory ? "تعديل القسم" : "إضافة قسم جديد"}
                </h2>

                <p>
                  أدخل بيانات القسم الأساسية.
                </p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={closeModal}
                aria-label="إغلاق"
              >
                <X size={20} />
              </button>
            </div>

            <form
              className={styles.form}
              onSubmit={handleSubmit}
            >
              <label className={styles.field}>
                <span>اسم القسم</span>

                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="مثال: الملابس"
                  required
                />
              </label>

              <label className={styles.field}>
                <span>وصف القسم</span>

                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                  placeholder="اكتب وصفًا مختصرًا للقسم..."
                  rows={4}
                  required
                />
              </label>

              <label className={styles.field}>
                <span>
                  <ImageIcon size={15} />
                  رابط صورة القسم
                </span>

                <input
                  value={form.image}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      image: event.target.value,
                    })
                  }
                  placeholder="/images/categories/example.webp"
                  dir="ltr"
                  required
                />
              </label>

              {editingCategory && (
                <div className={styles.slugNotice}>
                  رابط القسم ثابت ولن يتغير عند تعديل الاسم:
                  <strong dir="ltr">{editingCategory.slug}</strong>
                </div>
              )}

              {formError && (
                <p className={styles.formError}>
                  {formError}
                </p>
              )}

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeModal}
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  className={styles.saveButton}
                >
                  {editingCategory ? "حفظ التعديلات" : "إضافة القسم"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
