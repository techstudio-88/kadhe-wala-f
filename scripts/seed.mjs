#!/usr/bin/env node
/**
 * Khanak product seeder.
 *   node scripts/seed.mjs
 * Reads NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (or anon key)
 * from the environment or .env.local, then upserts the catalogue into
 * Supabase `khanak_products` (schema: lib/db/schema.ts / supabase/schema.sql).
 * Without keys it prints the equivalent SQL instead of failing silently.
 */
import { readFileSync, existsSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

function envFromLocal() {
  const out = {};
  if (existsSync('.env.local')) {
    for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
      const m = line.match(/^\s*([\w.]+)\s*=\s*(.*)\s*$/);
      if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
  return out;
}
const local = envFromLocal();
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || local.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || local.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || local.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// [id, name, pack, category, price, mrp, eta, instant, rating, reviews, art, personalisable, stock]
const ROWS = [
  ['p01', 'Rajkumari Bridal Kada Set — Antique Gold', 'Set of 2 kade + 12 glass chudi', 'bridal', 2999, 4999, '2-3 DAYS', 1, 4.8, 2314, 'bridal', 1, 34],
  ['p02', 'Meenakari Kada Pair — Maroon Enamel', 'Pair · 22mm width', 'kade', 1299, 2199, '2-3 DAYS', 1, 4.7, 1180, 'kada', 0, 52],
  ['p03', 'Banarasi Kangan — Temple Gold Finish', 'Set of 4 kangan', 'kangan', 1499, 2599, '2-3 DAYS', 1, 4.6, 864, 'kangan', 0, 28],
  ['p04', 'Glass Chudi Dozen — Emerald Green', '12 glass bangles', 'glass', 499, 899, '2-3 DAYS', 1, 4.5, 3402, 'glass', 0, 140],
  ['p05', 'Glass Chudi Dozen — Bridal Red', '12 glass bangles', 'glass', 499, 899, '2-3 DAYS', 1, 4.7, 5107, 'glass', 0, 210],
  ['p06', 'Lehenga Shade-Match Set — Made to Your Outfit', 'Custom · made in 3-5 days', 'custom', 1899, 3299, 'MADE IN 3-5 DAYS', 0, 4.9, 692, 'bridal', 1, 99],
  ['p07', 'Luxury Velvet Box — Bride Name Engraved', 'Box + engraving plate', 'velvet', 799, 1499, '2-3 DAYS', 1, 4.8, 1450, 'box', 1, 67],
  ['p08', 'Velvet Box Duo — Red & Gold', 'Set of 2 boxes', 'velvet', 1199, 1999, 'MADE IN 3-5 DAYS', 0, 4.6, 388, 'box', 1, 41],
  ['p09', 'Daily Wear Metal Bangles — Rose Gold', 'Set of 6 · scratch-resistant', 'daily', 699, 1199, '2-3 DAYS', 1, 4.4, 2210, 'daily', 0, 88],
  ['p10', 'Karwa Chauth Festive Set — Red & Gold', '14-piece combo', 'festive', 1799, 2999, '2-3 DAYS', 1, 4.8, 975, 'bridal', 1, 46],
  ['p11', 'Teej Green Glass Set — 18 Pcs', '18 glass chudi + 2 kade', 'festive', 999, 1699, '2-3 DAYS', 1, 4.5, 733, 'glass', 0, 73],
  ['p12', 'Gift Hamper — Kada, Kangan & Velvet Pouch', 'Curated gift box', 'gifting', 2199, 3499, '2-3 DAYS', 1, 4.7, 512, 'bridal', 1, 30],
  ['p13', 'Pastel Pink Glass Chudi — Set of 24', '24 glass bangles', 'glass', 649, 999, '2-3 DAYS', 1, 4.6, 1893, 'glass', 0, 120],
  ['p14', 'Polki Kangan Set — Ivory & Gold', 'Set of 2 · polki stones', 'kangan', 2499, 3999, 'MADE IN 3-5 DAYS', 0, 4.8, 421, 'kangan', 0, 18],
  ['p15', 'Plain Gold-Plated Kada — Daily Pair', 'Pair · unisize look', 'kade', 899, 1499, '2-3 DAYS', 1, 4.5, 2760, 'kada', 0, 95],
  ['p16', 'Bridal Chooda Set — Red & White', '21-piece chooda set', 'bridal', 3499, 5999, '2-3 DAYS', 1, 4.9, 1601, 'bridal', 1, 22],
  ['p17', 'Rainbow Glass Bangles — Set of 36', '36 assorted glass chudi', 'glass', 799, 1399, '2-3 DAYS', 1, 4.4, 987, 'glass', 0, 64],
  ['p18', 'Oxidised Silver Kangan — Temple Pair', 'Set of 2', 'kangan', 999, 1799, '2-3 DAYS', 1, 4.3, 654, 'kangan', 0, 50],
  ['p19', 'Office Daily Set — Thin Metal Bangles', 'Set of 8', 'daily', 449, 799, '2-3 DAYS', 1, 4.2, 1319, 'daily', 0, 160],
  ['p20', 'Diwali Gift Combo — Lights & Kade', 'Gift combo box', 'gifting', 1599, 2499, '2-3 DAYS', 1, 4.6, 430, 'bridal', 1, 39],
  ['p21', 'Emerald Bridal Set — Kada + Kangan + Chudi', '27-piece set', 'bridal', 3999, 6999, 'MADE IN 3-5 DAYS', 0, 4.8, 298, 'bridal', 1, 12],
  ['p22', 'Mehendi Green Glass Set', '12 glass bangles', 'festive', 399, 699, '2-3 DAYS', 1, 4.4, 845, 'glass', 0, 110],
  ['p23', 'Engraved Kada — Name Band', 'Single kada · custom', 'kade', 1199, 1999, 'MADE IN 3-5 DAYS', 0, 4.7, 367, 'kada', 1, 80],
  ['p24', 'Mini Velvet Pouch — Sindoor & Bangle Safe', 'Pouch · drawstring', 'velvet', 299, 499, '2-3 DAYS', 1, 4.5, 2088, 'box', 0, 240],
];

const records = ROWS.map(([id, name, pack, category, price, mrp, eta_label, instant, rating, reviews, art, personalisable, stock]) => ({
  id, slug: id, name, pack, category, price, mrp, eta_label, instant: !!instant,
  rating, reviews, art, personalisable: !!personalisable, stock,
  image: `/images/${category}/01.jpg`,
}));

if (!URL_ || !KEY) {
  console.log('Supabase env not set — set NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env.local, then re-run.');
  console.log(`Would upsert ${records.length} products. First row:`, records[0]);
  process.exit(0);
}

const supabase = createClient(URL_, KEY);
const { error } = await supabase.from('khanak_products').upsert(records, { onConflict: 'id' });
if (error) { console.error('Seed failed:', error.message); process.exit(1); }
console.log(`Seeded ${records.length} products into khanak_products ✅`);
