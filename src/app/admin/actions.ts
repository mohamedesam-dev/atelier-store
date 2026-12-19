"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { category, newsletter, order, product, user } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import {
  isDatabaseErrorCode,
  isValidOrderStatus,
  isValidSlug,
  isValidUserRole,
  isValidUuid,
  normalizeSlug,
  parseNonNegativeInt,
  parseOptionalPhotoId,
  parsePriceToCents,
} from "@/lib/admin-validation";
import { normalizeEmail } from "@/lib/email";

export type AdminActionState = {
  ok: boolean;
  message: string;
};

function revalidateStoreAndAdmin() {
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/customers");
  revalidatePath("/admin/newsletter");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/collections");
  revalidatePath("/new-arrivals");
}

function handleActionError(error: unknown, fallback: string): AdminActionState {
  if (error instanceof Error && error.message === "ADMIN_REQUIRED") {
    return { ok: false, message: "Admin access is required for this action." };
  }
  if (isDatabaseErrorCode(error, "23505")) {
    return { ok: false, message: "A record with that unique value already exists." };
  }
  if (isDatabaseErrorCode(error, "23503")) {
    return {
      ok: false,
      message: "This record is still referenced elsewhere and cannot be changed.",
    };
  }
  return { ok: false, message: fallback };
}

/* ---------- Products ---------- */

export async function createProductAction(
  _prev: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const name = String(form.get("name") ?? "").trim();
    const slugInput = String(form.get("slug") ?? "").trim();
    const slug = normalizeSlug(slugInput || name);
    const description = String(form.get("description") ?? "").trim();
    const priceCents = parsePriceToCents(form.get("price"));
    const stock = parseNonNegativeInt(form.get("stock"));
    const categoryIdRaw = String(form.get("categoryId") ?? "").trim();
    const isNew = form.get("isNew") === "on";
    const imageAlt = String(form.get("imageAlt") ?? "").trim();
    const photo = parseOptionalPhotoId(form.get("imageUrl"));

    if (!name || name.length > 140) {
      return { ok: false, message: "Enter a product name (1–140 characters)." };
    }
    if (!isValidSlug(slug)) {
      return {
        ok: false,
        message: "Slug must contain lowercase letters, numbers, and single hyphens.",
      };
    }
    if (priceCents === null) {
      return { ok: false, message: "Enter a valid non-negative price (e.g. 240 or 240.00)." };
    }
    if (stock === null) {
      return { ok: false, message: "Enter a valid non-negative integer stock count." };
    }
    if (categoryIdRaw && !isValidUuid(categoryIdRaw)) {
      return { ok: false, message: "Selected category is invalid." };
    }
    if (!photo.ok) {
      return { ok: false, message: photo.error };
    }

    await db.insert(product).values({
      name,
      slug,
      description,
      priceCents,
      stock,
      categoryId: categoryIdRaw || null,
      isNew,
      imageUrl: photo.value,
      imageAlt: imageAlt || name,
    });

    revalidateStoreAndAdmin();
    return { ok: true, message: `Created "${name}".` };
  } catch (error) {
    return handleActionError(error, "Could not create product. Please try again.");
  }
}

export async function updateProductAction(
  _prev: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const id = String(form.get("id") ?? "").trim();
    const name = String(form.get("name") ?? "").trim();
    const slug = normalizeSlug(form.get("slug"));
    const description = String(form.get("description") ?? "").trim();
    const priceCents = parsePriceToCents(form.get("price"));
    const stock = parseNonNegativeInt(form.get("stock"));
    const categoryIdRaw = String(form.get("categoryId") ?? "").trim();
    const isNew = form.get("isNew") === "on";
    const imageAlt = String(form.get("imageAlt") ?? "").trim();
    const photo = parseOptionalPhotoId(form.get("imageUrl"));

    if (!isValidUuid(id)) {
      return { ok: false, message: "Invalid product ID." };
    }
    if (!name || name.length > 140) {
      return { ok: false, message: "Enter a product name (1–140 characters)." };
    }
    if (!isValidSlug(slug)) {
      return {
        ok: false,
        message: "Slug must contain lowercase letters, numbers, and single hyphens.",
      };
    }
    if (priceCents === null) {
      return { ok: false, message: "Enter a valid non-negative price." };
    }
    if (stock === null) {
      return { ok: false, message: "Enter a valid non-negative integer stock count." };
    }
    if (categoryIdRaw && !isValidUuid(categoryIdRaw)) {
      return { ok: false, message: "Selected category is invalid." };
    }
    if (!photo.ok) {
      return { ok: false, message: photo.error };
    }

    const updated = await db
      .update(product)
      .set({
        name,
        slug,
        description,
        priceCents,
        stock,
        categoryId: categoryIdRaw || null,
        isNew,
        imageUrl: photo.value,
        imageAlt: imageAlt || name,
      })
      .where(eq(product.id, id))
      .returning({ id: product.id });

    if (updated.length === 0) {
      return { ok: false, message: "Product not found." };
    }

    revalidateStoreAndAdmin();
    return { ok: true, message: `Updated "${name}".` };
  } catch (error) {
    return handleActionError(error, "Could not update product. Please try again.");
  }
}

export async function deleteProductAction(
  _prev: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const id = String(form.get("id") ?? "").trim();
    if (!isValidUuid(id)) {
      return { ok: false, message: "Invalid product ID." };
    }

    const deleted = await db
      .delete(product)
      .where(eq(product.id, id))
      .returning({ name: product.name });

    if (deleted.length === 0) {
      return { ok: false, message: "Product not found." };
    }

    revalidateStoreAndAdmin();
    return { ok: true, message: `Deleted "${deleted[0].name}".` };
  } catch (error) {
    return handleActionError(
      error,
      "Could not delete product. Products linked to orders cannot be removed.",
    );
  }
}

/* ---------- Categories ---------- */

export async function createCategoryAction(
  _prev: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const label = String(form.get("label") ?? "").trim();
    const slugInput = String(form.get("slug") ?? "").trim();
    const slug = normalizeSlug(slugInput || label);
    const sortOrder = parseNonNegativeInt(form.get("sortOrder") || "0", 10_000);
    const imageAlt = String(form.get("imageAlt") ?? "").trim();
    const photo = parseOptionalPhotoId(form.get("imageUrl"));

    if (!label || label.length > 80) {
      return { ok: false, message: "Enter a category label (1–80 characters)." };
    }
    if (!isValidSlug(slug)) {
      return {
        ok: false,
        message: "Slug must contain lowercase letters, numbers, and single hyphens.",
      };
    }
    if (sortOrder === null) {
      return { ok: false, message: "Sort order must be a non-negative integer." };
    }
    if (!photo.ok) {
      return { ok: false, message: photo.error };
    }

    await db.insert(category).values({
      label,
      slug,
      sortOrder,
      imageUrl: photo.value,
      imageAlt: photo.value ? imageAlt || label : null,
    });

    revalidateStoreAndAdmin();
    return { ok: true, message: `Created category "${label}".` };
  } catch (error) {
    return handleActionError(error, "Could not create category. Please try again.");
  }
}

export async function updateCategoryAction(
  _prev: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const id = String(form.get("id") ?? "").trim();
    const label = String(form.get("label") ?? "").trim();
    const slug = normalizeSlug(form.get("slug"));
    const sortOrder = parseNonNegativeInt(form.get("sortOrder") || "0", 10_000);
    const imageAlt = String(form.get("imageAlt") ?? "").trim();
    const photo = parseOptionalPhotoId(form.get("imageUrl"));

    if (!isValidUuid(id)) {
      return { ok: false, message: "Invalid category ID." };
    }
    if (!label || label.length > 80) {
      return { ok: false, message: "Enter a category label (1–80 characters)." };
    }
    if (!isValidSlug(slug)) {
      return {
        ok: false,
        message: "Slug must contain lowercase letters, numbers, and single hyphens.",
      };
    }
    if (sortOrder === null) {
      return { ok: false, message: "Sort order must be a non-negative integer." };
    }
    if (!photo.ok) {
      return { ok: false, message: photo.error };
    }

    const updated = await db
      .update(category)
      .set({
        label,
        slug,
        sortOrder,
        imageUrl: photo.value,
        imageAlt: photo.value ? imageAlt || label : null,
      })
      .where(eq(category.id, id))
      .returning({ id: category.id });

    if (updated.length === 0) {
      return { ok: false, message: "Category not found." };
    }

    revalidateStoreAndAdmin();
    return { ok: true, message: `Updated category "${label}".` };
  } catch (error) {
    return handleActionError(error, "Could not update category. Please try again.");
  }
}

export async function deleteCategoryAction(
  _prev: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const id = String(form.get("id") ?? "").trim();
    if (!isValidUuid(id)) {
      return { ok: false, message: "Invalid category ID." };
    }

    const linked = await db
      .select({ id: product.id })
      .from(product)
      .where(eq(product.categoryId, id))
      .limit(1);

    if (linked.length > 0) {
      return {
        ok: false,
        message: "Reassign or delete products in this category before removing it.",
      };
    }

    const deleted = await db
      .delete(category)
      .where(eq(category.id, id))
      .returning({ label: category.label });

    if (deleted.length === 0) {
      return { ok: false, message: "Category not found." };
    }

    revalidateStoreAndAdmin();
    return { ok: true, message: `Deleted category "${deleted[0].label}".` };
  } catch (error) {
    return handleActionError(error, "Could not delete category. Please try again.");
  }
}

/* ---------- Orders ---------- */

export async function updateOrderStatusAction(
  _prev: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const id = String(form.get("id") ?? "").trim();
    const status = String(form.get("status") ?? "").trim();

    if (!isValidUuid(id)) {
      return { ok: false, message: "Invalid order ID." };
    }
    if (!isValidOrderStatus(status)) {
      return { ok: false, message: "Select a valid order status." };
    }

    const updated = await db
      .update(order)
      .set({ status })
      .where(eq(order.id, id))
      .returning({ id: order.id });

    if (updated.length === 0) {
      return { ok: false, message: "Order not found." };
    }

    revalidateStoreAndAdmin();
    return { ok: true, message: `Order updated to ${status}.` };
  } catch (error) {
    return handleActionError(error, "Could not update order status.");
  }
}

/* ---------- Customers & Roles ---------- */

export async function updateUserRoleAction(
  _prev: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireAdmin();
    const id = String(form.get("id") ?? "").trim();
    const role = String(form.get("role") ?? "").trim();

    if (!id) {
      return { ok: false, message: "Invalid user ID." };
    }
    if (!isValidUserRole(role)) {
      return { ok: false, message: "Select a valid role." };
    }
    if (id === actor.id && role !== "admin") {
      return { ok: false, message: "You cannot remove your own admin access." };
    }

    const updated = await db
      .update(user)
      .set({ role, updatedAt: new Date() })
      .where(eq(user.id, id))
      .returning({ email: user.email });

    if (updated.length === 0) {
      return { ok: false, message: "User not found." };
    }

    revalidateStoreAndAdmin();
    return { ok: true, message: `Updated role for ${updated[0].email} to ${role}.` };
  } catch (error) {
    return handleActionError(error, "Could not update user role.");
  }
}

/* ---------- Newsletter ---------- */

export async function deleteNewsletterAction(
  _prev: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const email = normalizeEmail(form.get("email"));
    if (!email) {
      return { ok: false, message: "Invalid email address." };
    }

    const deleted = await db
      .delete(newsletter)
      .where(eq(newsletter.email, email))
      .returning({ email: newsletter.email });

    if (deleted.length === 0) {
      return { ok: false, message: "Subscriber not found." };
    }

    revalidateStoreAndAdmin();
    return { ok: true, message: `Removed ${deleted[0].email}.` };
  } catch (error) {
    return handleActionError(error, "Could not remove subscriber.");
  }
}
