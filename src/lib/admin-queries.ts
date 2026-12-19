import "server-only";
import { connection } from "next/server";
import { asc, desc, eq, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { category, newsletter, order, orderItem, product, user } from "@/db/schema";
import { LOW_STOCK_THRESHOLD, type OrderStatus, type UserRole } from "@/lib/admin-validation";

export type AdminOverviewStats = {
  revenueCents: number;
  orderCount: number;
  pendingOrderCount: number;
  productCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  categoryCount: number;
  customerCount: number;
  newsletterCount: number;
};

export type AdminProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  imageUrl: string | null;
  imageAlt: string;
  categoryId: string | null;
  categoryLabel: string;
  categorySlug: string;
  isNew: boolean;
  stock: number;
  createdAt: Date;
};

export type AdminCategoryRow = {
  id: string;
  slug: string;
  label: string;
  imageUrl: string | null;
  imageAlt: string | null;
  sortOrder: number;
  productCount: number;
};

export type AdminOrderRow = {
  id: string;
  status: OrderStatus;
  totalCents: number;
  createdAt: Date;
  customerName: string;
  customerEmail: string;
  itemCount: number;
};

export type AdminCustomerRow = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  orderCount: number;
  totalSpentCents: number;
};

export type AdminNewsletterRow = {
  email: string;
  requestedAt: Date;
};

export async function getAdminOverview() {
  await connection();

  const [
    [revenueRow],
    [orderRow],
    [pendingRow],
    [productRow],
    [lowStockRow],
    [outOfStockRow],
    [categoryRow],
    [customerRow],
    [newsletterRow],
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    db
      .select({
        total: sql<number>`coalesce(sum(${order.totalCents}), 0)::int`,
      })
      .from(order)
      .where(sql`${order.status} in ('paid', 'shipped')`),
    db.select({ count: sql<number>`count(*)::int` }).from(order),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(order)
      .where(eq(order.status, "pending")),
    db.select({ count: sql<number>`count(*)::int` }).from(product),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(product)
      .where(lte(product.stock, LOW_STOCK_THRESHOLD)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(product)
      .where(eq(product.stock, 0)),
    db.select({ count: sql<number>`count(*)::int` }).from(category),
    db.select({ count: sql<number>`count(*)::int` }).from(user),
    db.select({ count: sql<number>`count(*)::int` }).from(newsletter),
    db
      .select({
        id: order.id,
        status: order.status,
        totalCents: order.totalCents,
        createdAt: order.createdAt,
        customerName: user.name,
        customerEmail: user.email,
      })
      .from(order)
      .innerJoin(user, eq(order.userId, user.id))
      .orderBy(desc(order.createdAt))
      .limit(6),
    db
      .select({
        id: product.id,
        slug: product.slug,
        name: product.name,
        stock: product.stock,
        priceCents: product.priceCents,
      })
      .from(product)
      .where(lte(product.stock, LOW_STOCK_THRESHOLD))
      .orderBy(asc(product.stock), asc(product.name))
      .limit(8),
  ]);

  const stats: AdminOverviewStats = {
    revenueCents: Number(revenueRow?.total ?? 0),
    orderCount: Number(orderRow?.count ?? 0),
    pendingOrderCount: Number(pendingRow?.count ?? 0),
    productCount: Number(productRow?.count ?? 0),
    lowStockCount: Number(lowStockRow?.count ?? 0),
    outOfStockCount: Number(outOfStockRow?.count ?? 0),
    categoryCount: Number(categoryRow?.count ?? 0),
    customerCount: Number(customerRow?.count ?? 0),
    newsletterCount: Number(newsletterRow?.count ?? 0),
  };

  return {
    stats,
    recentOrders: recentOrders.map((row) => ({
      ...row,
      status: row.status as OrderStatus,
    })),
    lowStockProducts,
  };
}

export async function getAdminCategories(): Promise<AdminCategoryRow[]> {
  await connection();

  const rows = await db
    .select({
      id: category.id,
      slug: category.slug,
      label: category.label,
      imageUrl: category.imageUrl,
      imageAlt: category.imageAlt,
      sortOrder: category.sortOrder,
      productCount: sql<number>`count(${product.id})::int`,
    })
    .from(category)
    .leftJoin(product, eq(product.categoryId, category.id))
    .groupBy(category.id)
    .orderBy(asc(category.sortOrder), asc(category.slug));

  return rows.map((row) => ({
    ...row,
    productCount: Number(row.productCount ?? 0),
  }));
}

export async function getAdminProducts(): Promise<AdminProductRow[]> {
  await connection();

  const rows = await db
    .select({
      id: product.id,
      slug: product.slug,
      name: product.name,
      description: product.description,
      priceCents: product.priceCents,
      imageUrl: product.imageUrl,
      imageAlt: product.imageAlt,
      categoryId: product.categoryId,
      categoryLabel: category.label,
      categorySlug: category.slug,
      isNew: product.isNew,
      stock: product.stock,
      createdAt: product.createdAt,
    })
    .from(product)
    .leftJoin(category, eq(product.categoryId, category.id))
    .orderBy(desc(product.createdAt), asc(product.name));

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    priceCents: row.priceCents,
    imageUrl: row.imageUrl,
    imageAlt: row.imageAlt,
    categoryId: row.categoryId,
    categoryLabel: row.categoryLabel ?? "Unassigned",
    categorySlug: row.categorySlug ?? "",
    isNew: row.isNew,
    stock: row.stock,
    createdAt: row.createdAt,
  }));
}

export async function getAdminOrders(): Promise<AdminOrderRow[]> {
  await connection();

  const rows = await db
    .select({
      id: order.id,
      status: order.status,
      totalCents: order.totalCents,
      createdAt: order.createdAt,
      customerName: user.name,
      customerEmail: user.email,
      itemCount: sql<number>`coalesce(sum(${orderItem.quantity}), 0)::int`,
    })
    .from(order)
    .innerJoin(user, eq(order.userId, user.id))
    .leftJoin(orderItem, eq(orderItem.orderId, order.id))
    .groupBy(order.id, user.name, user.email)
    .orderBy(desc(order.createdAt));

  return rows.map((row) => ({
    id: row.id,
    status: row.status as OrderStatus,
    totalCents: row.totalCents,
    createdAt: row.createdAt,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    itemCount: Number(row.itemCount ?? 0),
  }));
}

export async function getAdminCustomers(): Promise<AdminCustomerRow[]> {
  await connection();

  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      orderCount: sql<number>`count(${order.id})::int`,
      totalSpentCents: sql<number>`coalesce(sum(case when ${order.status} in ('paid', 'shipped') then ${order.totalCents} else 0 end), 0)::int`,
    })
    .from(user)
    .leftJoin(order, eq(order.userId, user.id))
    .groupBy(user.id)
    .orderBy(desc(user.createdAt));

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role === "admin" ? "admin" : "customer",
    createdAt: row.createdAt,
    orderCount: Number(row.orderCount ?? 0),
    totalSpentCents: Number(row.totalSpentCents ?? 0),
  }));
}

export async function getAdminNewsletter(): Promise<AdminNewsletterRow[]> {
  await connection();

  return db
    .select({
      email: newsletter.email,
      requestedAt: newsletter.requestedAt,
    })
    .from(newsletter)
    .orderBy(desc(newsletter.requestedAt));
}
