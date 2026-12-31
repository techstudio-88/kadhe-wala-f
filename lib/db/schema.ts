import { pgTable, text, integer, numeric, boolean, jsonb, timestamp } from 'drizzle-orm/pg-core';

/** Khanak database schema (Drizzle ORM).
 *  Mirrors the live Supabase tables (see supabase/schema.sql).
 *  Use with `npx drizzle-kit generate` / `npx drizzle-kit push` once
 *  DATABASE_URL points at the Postgres instance; the app itself talks to
 *  Supabase/PostgREST and in-memory fallbacks, so Drizzle is the typed
 *  schema source of truth for migrations and seeding. */

export const products = pgTable('khanak_products', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  pack: text('pack'),
  category: text('category').notNull(),
  price: numeric('price').notNull(),
  mrp: numeric('mrp').notNull(),
  etaLabel: text('eta_label'),
  instant: boolean('instant').default(true),
  rating: numeric('rating').default('4.5'),
  reviews: integer('reviews').default(0),
  badge: text('badge'),
  description: text('description'),
  colors: jsonb('colors'),
  art: text('art'),
  personalisable: boolean('personalisable').default(false),
  stock: integer('stock').default(50),
  image: text('image'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const users = pgTable('khanak_users', {
  email: text('email').primaryKey(),
  name: text('name'),
  phone: text('phone').default(''),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const orders = pgTable('khanak_orders', {
  id: text('id').primaryKey(),
  customerName: text('customer_name').notNull(),
  phone: text('phone').notNull(),
  address: text('address').notNull(),
  pincode: text('pincode').notNull(),
  city: text('city').notNull(),
  payment: text('payment').notNull(),
  total: numeric('total').notNull(),
  items: jsonb('items').notNull(),
  hub: text('hub'),
  hasCustom: boolean('has_custom').default(false),
  status: text('status').default('CONFIRMED'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const matchRequests = pgTable('khanak_match_requests', {
  id: text('id').primaryKey(),
  customerName: text('customer_name').default(''),
  email: text('email').default(''),
  phone: text('phone').default(''),
  shadeName: text('shade_name').notNull(),
  shadeCss: text('shade_css'),
  style: text('style'),
  finish: text('finish'),
  size: text('size'),
  status: text('status').default('PENDING'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const supportTickets = pgTable('khanak_support_tickets', {
  id: text('id').primaryKey(),
  name: text('name').default(''),
  email: text('email').default(''),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  orderId: text('order_id'),
  status: text('status').default('OPEN'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const sampleRequests = pgTable('khanak_sample_requests', {
  ref: text('ref').primaryKey(),
  boutique: text('boutique').notNull(),
  owner: text('owner').default(''),
  phone: text('phone').notNull(),
  city: text('city').notNull(),
  interest: text('interest').notNull(),
  quantity: integer('quantity').default(0),
  status: text('status').default('KARKHANA_CALLBACK_QUEUED'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const sellerApplications = pgTable('khanak_seller_applications', {
  id: text('id').primaryKey(),
  businessType: text('business_type').notNull(),
  businessName: text('business_name').notNull(),
  ownerName: text('owner_name').notNull(),
  phone: text('phone').notNull(),
  whatsapp: text('whatsapp').default(''),
  email: text('email').default(''),
  city: text('city').notNull(),
  pincode: text('pincode').default(''),
  gstin: text('gstin').default(''),
  categories: jsonb('categories').default([]),
  capacity: text('capacity').default(''),
  years: text('years').default(''),
  message: text('message').default(''),
  status: text('status').default('PENDING'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});
