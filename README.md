# Khanak — "Blinkit for Kade, Kangan & Bangles"

A production-ready, full-stack quick-commerce web app for bangles — modelled on the
Blinkit UX: sticky location header, debounced instant search, dense product grid,
ADD→stepper morph, slide-over cart, floating cart pill and live order tracking —
with Khanak's own bridal identity (deep maroon + antique gold, **not** Blinkit's
yellow/green palette) and the domain features from the bridal/Firozabad-karkhana
concept: **lehenga photo shade-matching**, **engraved velvet boxes**, and a
**Boutique B2B sample/karkhana mode**.

## Run it

```bash
npm install        # or: pnpm install
cp .env.example .env.local   # optional — app runs fully without any keys
npm run dev        # http://localhost:3000  (binds 0.0.0.0 for previews)
```

Production:

```bash
npm run build
npm run start
```

## Deploy

- **Vercel:** import this GitHub repo (`techstudio-88/kadhe-wala-f`) — `vercel.json`
  is included (framework `nextjs`). This repo's branch deployment uses the
  `arena/*` branch; merge to `main` for the production deployment.
- **Supabase (optional but recommended):** run [`supabase/schema.sql`](supabase/schema.sql)
  in the SQL editor of your project, then set these env vars in Vercel
  (Project → Settings → Environment Variables) and locally in `.env.local`:

  ```
  NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable/anon key>
  SUPABASE_SERVICE_ROLE_KEY=<service role key, server-only>
  ```

  With those set, `POST /api/orders` and `POST /api/samples` also mirror rows
  into `khanak_orders` / `khanak_sample_requests`. Without them everything
  still works: cart/orders/addresses persist in `localStorage`
  (key `khanak-store-v1`) and the APIs keep an in-memory book.

## Features (all buttons work — no dead ends)

| Area | What's implemented |
|---|---|
| Header | Sticky maroon header: logo, live location ("Deliver in 12–20 mins", editable pincode/city picker with 8 hub cities), instant search with debounced-style suggestion dropdown + trending chips + voice search (Web Speech API) + photo-match shortcut, Boutique toggle, Account, cart pill with live count/total |
| Category rail | Horizontal scrollable rail (All, Bridal Sets, Kade, Kangan, Glass, Lehenga-Match Custom, Velvet Boxes, Daily, Festive, Gifting) with icons and active gold underline |
| Hero & promos | "Lehenga Shade Match in 24H", "Firozabad Karkhana Direct", "Velvet Box + Engraving" banners — all clickable |
| Product grid | Blinkit density: 2-col mobile → 6-col desktop, square SVG product art (zero broken images), ETA badge (`15 MINS` / `CUSTOM 48H`), rating, pack, per-card size selector (2-2…2-10), MRP strike-off, % OFF, ADD button morphing into `[- n +]` stepper, wishlist hearts |
| Velvet-box personalisation | On eligible items: bride name, wedding date, groom/family note, box colour, size → +₹299 engraving, live plate preview, shown in cart & order receipt |
| Lehenga shade-match | Upload/drag-drop outfit photo → real dominant colours extracted **locally in the browser via canvas** (no hardcoded palettes; photo never leaves the device) → pick shade, style (glass/kada/kangan/bridal), size → custom-priced set added to cart + server-ranked close matches from `/api/shade-match` |
| Cart drawer | Slide-over with per-line engraving summaries, free-delivery progress (₹499), handling (free ≥ ₹999), working promos **BRIDE10** (10% ≤ ₹300, min ₹999), **FIRST50** (₹50 off ≥ ₹499), **FESTIVE15** (15% ≤ ₹350, min ₹1,499), bill breakup, name/mobile/address/payment (UPI/COD/Card) checkout with validation |
| Orders & tracking | Confirmation screen → account view with live timeline (Confirmed → Hub Packed → Rider Assigned → Out for Delivery → Delivered; demo timing accelerated, labelled as such), 1-tap reorder, saved sizes profile, addresses CRUD, profile edit |
| Boutique B2B mode | Switchable mode: sample packs (orderable into cart), unit-vs-box economics calculator with tiered karkhana pricing & margin table, bulk-inquiry form → `/api/samples` with a reference ID |
| App-open flow | Animated splash (assembling bangle rings + wordmark) → login/signup screen with sliding Blinkit-style offer cards, language picker, show/hide password, guest mode; seeded demo account (see `lib/auth.ts`), accounts persist locally + mirror to Supabase `khanak_users` via `/api/auth` |
| Category themes | Tapping a category recolours the **entire app** (header, buttons, cards, cart) via CSS-variable themes in `lib/themes.ts` with a smooth colour morph; **All** keeps the default Khanak maroon |
| Languages | 11 Indian languages (English, हिन्दी, Hinglish, मराठी, বাংলা, தமிழ், తెలుగు, ગુજરાતી, ಕನ್ನಡ, ਪੰਜਾਬੀ, മലയാളം) — header globe menu + login screen + Account; persisted |
| Location permission | "Use my current location" (browser Geolocation) → nearest hub by distance with live km + ETA bucket; graceful pincode fallback on denial |
| Motion everywhere | Auto-sliding offer carousel under search (Blinkit/Flipkart-Mint style, swipeable), header marquee ticker, skeleton shimmer on category switch, scroll-reveal sections, cart-pill bounce on add, hover-lift product cards, and an animated order-success burst (confetti + auto-opening live tracking; placement has a hard 4s network ceiling so it can never hang) |
| APIs | `GET /api/products?category=&q=&mode=`, `POST/GET /api/orders`, `POST /api/shade-match`, `POST/GET /api/samples` — all input validated with Zod, Indian phone/pincode rules enforced server-side |
| A11y & polish | Keyboard-focus rings, Esc-to-close dialogs, aria labels/live regions, `en-IN` ₹ formatting, marquee-free dense spacing, mobile-first responsive |

## File structure

```
app/
  layout.tsx  page.tsx  globals.css
  api/products/route.ts  api/orders/route.ts  api/shade-match/route.ts  api/samples/route.ts
components/
  Navbar.tsx  CategoryRail.tsx  ProductCard.tsx  ProductGrid.tsx
  CartDrawer.tsx  ShadeMatchModal.tsx  PersonalizeModal.tsx
  OrderModal.tsx  BoutiquePanel.tsx  BangleArt.tsx
data/catalog.ts        # 24 products, promos, sample packs, cities/hubs
store/cartStore.ts     # Zustand + localStorage persist (cart, orders, profile, addresses, location)
lib/format.ts          # ₹ formatting, colour naming;  lib/supabase.ts (optional client)
supabase/schema.sql    # tables + RLS demo policies
```


## v3 — timeline honesty, onboarding, proofing & B2B depth

- **No fake 15-minute promise.** UI/motion borrows Blinkit's polish, but delivery is
  Amazon-style: ready sets arrive in **2–4 days** (`2-3 DAYS` badges, distance-based
  ETA), custom shade-matches are `MADE IN 3-5 DAYS`. Tracking: Confirmed → Packed →
  Shipped → Out for Delivery → Delivered.
- **5-second logo splash** — rings self-draw, letters stagger, shine sweep, tagline,
  full-duration progress bar (tap to skip).
- **First-run onboarding (before login):** pick from 11 languages (default **English**),
  then optional permission priming — Location (nearest hub + ETA), Microphone (voice
  search), Camera (lehenga photo match). Shown once (`langChosen` persisted).
- **Shade-match finishes:** Matte Gold / Antique Oxidised / Glass-Lac (with price deltas),
  stored per cart line with the outfit photo thumbnail.
- **Checkout proofing:** a dashed "Proof check" card shows the photo thumb, finish and
  the *exact* engraving spelling (bride name + formatted wedding date + box colour);
  order placement requires ticking the confirmation — fewer returns.
- **Trust layer:** explicit 7-day breakage/replacement guarantee for glass/lac in cart
  and on glass/bridal/festive cards; COD (≤ ₹49,999) / UPI readiness notes; wedding
  orders tagged in Account with 1-tap "Reorder matching sets" for bridesmaids/family.
- **B2B depth:** MOQ tier table (₹129 → ₹62/piece, highlights your calculator selection),
  sample-pack vs per-piece rate comparison, and one-tap WhatsApp inquiry export
  (plus copy + .txt download) from the bulk form.
- **Touch-first motion:** tap feedback (`:active` scale) everywhere — phones have no cursor.

## Try the demo flow

1. Pick **Moradabad 244001** (default) → search "red chudi" → ADD a set, change size.
2. Tap **Personalise velvet box** on a bridal set → "Ananya Sharma", a wedding date → Add.
3. Open cart → apply `BRIDE10` → checkout with a 10-digit mobile → **Place order**.
4. Watch the live tracking timeline advance; reorder in 1 tap from Account.
5. **Lehenga-Match**: upload any outfit photo (or a sample swatch) → pick shade + style → add custom set.
6. **Boutique B2B**: drag the volume slider, order a Starter Sample Box, send a bulk inquiry.

## V4 — Real photos, full commerce pages, AI Match + Admin

- **Real catalogue photography:** 56 internet-sourced photos in `public/images/<type>/`
  (bridal 7, glass 7, kade 6, kangan 6, velvet 6, custom 6, festive 6, daily 6,
  gifting 6), center-cropped and optimized. Wired into product cards, the auto-sliding
  offer carousel, home promo banners, the login-screen cards and dedicated galleries.
  SVG art remains as the fallback when a photo fails to load.
- **Dedicated pages:** `/shop` (search + category tabs), `/product/[slug]` (photo
  gallery, size/qty, related designs, breakage note), `/cart` (steppers, floating
  promo chips, bill), `/checkout` (address book, COD/UPI/Card, mandatory proof-check),
  `/my-orders` (live timeline, 1-tap reorder of matching sets, support tickets),
  `/order/[id]` (live tracking + receipt + scan-to-track QR), `/gift-boxes`
  (engraving explainer + live QR gift-card preview), `/ai-match` (AI engine landing +
  request ledger), `/admin` (PIN-gated control room).
- **AI Match engine (`lib/aiMatch.ts`):** extracts dominant named shades from the
  outfit photo (on-device), ranks the catalogue by colour distance + style fit,
  prices custom sets by style/finish. Every shade-match from home or `/ai-match`
  saves a request via `POST /api/match-requests` for admin proofing before the
  karkhana makes it.
- **Admin panel (`/admin` — demo PIN `khanak123`; set `ADMIN_PIN` in production):**
  orders with full status control + one-tap dispatch, match-request review
  (PENDING → APPROVED), support tickets. Backed by `/api/admin/orders`,
  `/api/admin/orders/[id]`, `/api/admin/match-requests`, `/api/admin/support`
  (`x-admin-pin` header). Reads Supabase when env keys exist, otherwise the server's
  in-memory book merged with the device's local orders — so the demo is fully
  operable with zero env vars.
- **Google login:** "Continue with Google" on the login screen →
  `/api/auth/google` (`?mode=json` for the button, redirect for direct visits) →
  `/api/auth/google/callback` exchanges the code, upserts `khanak_users`, and
  returns to `/?google=ok`. Needs `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` in
  Vercel env; until then the button explains itself and email login works.
- **Drizzle layer:** `lib/db/schema.ts` + `drizzle.config.ts/.json` mirror the
  Supabase tables; `scripts/seed.mjs` upserts the 24-product catalogue.
- **Extras:** QR codes (receipts, tracking, gift cards via the `qrcode` package),
  floating WhatsApp button, global toast viewport, shared `OrderTimeline`
  (admin status → customer tracking stays in sync), `SiteHeader` across dedicated
  pages, and `/api/health`.

## V5 — Pro Admin, Cinematic Landing, Contextual Permissions

- **Admin Panel (`/admin`) upgraded to a control room:**
  - **Overview dashboard** — aaj ki kamai, kul kamai, dispatch-pending, avg order
    value, items sold, customers (hold/ban counts), 7-day revenue bars, top-5
    products, haal ke orders, and a **High-value watchlist (₹50,000+)** with a
    red ₹2Lakh+ alert — bade orders pehle verify karo.
  - **Orders** — puri detail khulti hai: customer, phone (tap-to-call), full
    address, har item (size, custom shade/finish, engraving naam), bill, aur
    wahi timeline jo customer dekhta hai. Status manually update karo
    (CONFIRMED → PACKED → SHIPPED → OUT_FOR_DELIVERY → DELIVERED), 1-tap
    **Dispatch**, ya kisi order ko **Refuse** (CANCELLED) karo — jaise koi
    ₹5,00,000 wala box order galti se aa gaya ho.
  - **Customers** — har customer: orders, kul kharcha, status control.
    **HOLD** = login/browse chalega lekin order nahi hoga (checkout par saaf
    message). **BAN** = login hi band (server `/api/auth` 403 deta hai).
    Kisi ko bina order ke bhi number daal kar pehle se hold/ban kar sakte ho.
    Backed by `/api/admin/customers` + `/api/customer-status`.
  - **Products** — kaunsa item **upar pin** ho (⭐), kaunsa **band** ho shop
    mein (customer ko dikhega hi nahi), live price/stock edit. Sab
    `/api/admin/products` + `/api/product-flags` se turant sab visitors par
    lagu hota hai (home, shop, gift-boxes, product page).
  - Matches aur Support tabs pehle jaise hi hain.
- **Cinematic landing page** (`components/Landing.tsx`) — 5-second logo splash
  ke baad full-screen hero (Ken-Burns photo, floating price cards), scrolling
  marquee, stats, photo category tiles, feature cards, offers, kaise-kaam-karta-hai,
  testimonials — upar **language chips (11)**, neeche sticky **Start Purchasing**
  bar. Category tile tap karte hi wahi category khulti hai.
- **Permissions ab sirf use-time par** — puraana upfront onboarding permission
  step hata diya. Mic permission voice-search tap par, camera shade-match photo
  par, location checkout par "Meri location detect karo" button se. Landing par
  koi permission nahi maangi jaati.
- **Dynamic cart pill** — item add hote hi floating cart pill pop+bounce
  animation se react karta hai (`cartBump`).

## V6 — Seller Programme, Invoices, SEO/AEO/GEO, Admin Roles & Audit

- **Seller onboarding (`/sell`)** — dukandaars, godowns, karkhanas and boutiques register free (business type, contact, optional GSTIN, categories, capacity). Applications save via `POST /api/seller-applications` to Supabase `khanak_seller_applications` (or the in-memory book) and appear in the admin panel's new **Seller Applications** tab for Approve/Reject. Linked from the home seller banner and the site header.
- **Downloadable tax invoice** — `lib/invoice.ts` generates a print-ready invoice (items with shade/finish/engraving notes, full bill breakup, breakage-guarantee note) as a downloadable file, from the order page and the account orders modal.
- **Product pages, Amazon-style** — multi-photo gallery (arrows, counter, hover zoom, swipeable thumbs), delivery-by date, "About this item" highlights, policy cards (Delivery & COD, 7-day Breakage Guarantee, Free Size Exchange, Secure Payments & Invoice), an expandable **size chart (2-2 → 2-10)**, ratings breakdown with verified reviews, a recently-viewed rail, and Product JSON-LD.
- **Mobile taskbar** — Blinkit-style bottom navigation on small screens (Home, Shop, raised AI Match, Orders, Account) mounted across the app and all dedicated pages, with safe-area padding; the WhatsApp float clears it.
- **Checkout** — step indicator (Cart → Details & Payment → Confirmation) plus a trust stack: arrives-by date, downloadable-invoice note, breakage/size-exchange cover, dispatch hub.
- **Bug fix** — the account/orders modal no longer clips its detail pane (wider container, `minmax(0,1fr)` column, top-aligned grid, no horizontal scroll).
- **Admin Panel upgrades:**
  - **Role-based PINs** — Super Admin (`ADMIN_PIN`, full access), Orders Manager (`ADMIN_ORDERS_PIN`, orders only), Support Executive (`ADMIN_SUPPORT_PIN`, shade-match/support/seller viewing). Enforced server-side on every admin API (403 out-of-role); the panel hides disallowed sections and badges the active role.
  - **Audit log** — order status/rejections, customer hold/block, product changes, seller decisions and match reviews are recorded (`/api/admin/audit`, Super Admin) and shown on the Overview tab.
  - **Seller Applications tab**, **Export Orders (CSV)**, icon stat cards, and a full professional copy pass across the panel.
- **SEO / AEO / GEO** — honest metadata (2–4 day delivery), Open Graph/Twitter cards, Organization + WebSite JSON-LD, Product JSON-LD, FAQ with FAQPage schema on the landing page, `sitemap.xml`, `robots.txt`, PWA manifest with generated icons, and an `llms.txt` fact sheet for AI assistants. Set `NEXT_PUBLIC_SITE_URL` to the production domain.

## V7 — Home polish, search page, Coupons & Announcements admin

- **Home simplified**: the 3 mode pills (Standard/Custom/Boutique) and the 3 hero banner cards were removed. The shade-match, Firozabad karkhana and velvet-box messages now live as slides inside the auto-sliding offers carousel — boutique access stays on the carousel's 4th slide.
- **Search opens a results page**: Navbar search (typing + suggestion tap + voice) now navigates to `/shop?q=…` instead of scrolling the home grid; `/shop?cat=…` deep-links a category too (used by the seller page).
- **Business contact everywhere**: WhatsApp **+91 88599 85492** and **techstudio7808@gmail.com** are wired into the floating WhatsApp button (`wa.me/918859985492`), a home contact strip, a shared `Footer` (home/shop/sell) and the landing footer.
- **Mobile bottom taskbar fixed**: now visible below `lg` (was `sm:hidden`, which hid it in tablet-width preview panes) on home + all SiteHeader pages.
- **Admin — Coupons & Offers tab** (Super Admin): create/edit/delete live coupons (`/api/admin/coupons`, audited); the storefront hydrates its promo engine from `/api/coupons` on boot.
- **Admin — Announcement bar** (Super Admin): publish a store-wide marquee message from Overview (`/api/admin/announcement`); blank = default messages.
- **Admin — CSV exports**: customers and products spreadsheets alongside the existing orders export.
- **/sell upgrades**: category browse cards (live demand per category → `/shop?cat=…`), weekly-payout / pickup / quality-proof cards, and the shared footer.

## V8 — First-visit-only flow, white login, landing redesign, mobile product page, admin item listing

- **Splash/landing/login only once**: `splashSeen` + `guestMode` are persisted. After the first visit (login or guest or shade-match entry), opening home — or tapping the logo — goes straight to the storefront. Logo animation and login never replay; only an explicit logout brings login back.
- **White login screen**: the sliding offer carousel and dark gradient were removed from `AuthScreen`. Clean white layout: brand panel with trust points on the left, white form card on the right (tabs, Google, guest path unchanged).
- **Landing redesigned**: bright cream design with sticky top bar (language pills + Start), big headline, real-photo hero collage with price cards, live rating stats derived from the catalogue, category grid, why-Khanak cards, offer cards, 3-step how-it-works, testimonials, FAQ (JSON-LD kept) and a two-button sticky CTA bar.
- **Product page is truly mobile**: gallery + details stack in one column until `lg` (was `md`, which looked like a squeezed PC layout in wide preview panes). Added a mobile sticky buy bar (price + Add to cart) above the bottom taskbar; desktop keeps the buy box. Search inputs use 16px on mobile to stop iOS auto-zoom.
- **Admin item listing (complete)**: Products tab now has a "Naya Item List Karo" form — name, category, pack, price, MRP, stock, badge, description, photo picker (category gallery thumbnails or custom URL), ready-stock / made-to-order toggle, personalization toggle. New items go live instantly via `/api/admin/listings` (Super Admin, audited, Supabase mirror best-effort) and merge into `/api/products`, home grid, shop, search and product pages. Listed items can be removed from the same tab.


## V9 — OTP login, seller verification, ETA, emails (Dec 2026)

- **Login fixed**: mobile inputs accept autofill (`type=tel`, `tel-national`, +91/0 normalisation) and an optional **WhatsApp OTP login** was added — skippable any time (verification is never compulsory for customers).
- **WhatsApp OTP (OpenWA-OTP)**: `POST /api/otp/send` + `/api/otp/verify`. Set `OPENWA_BASE_URL`, `OPENWA_APP_SLUG`, `OPENWA_API_KEY` to enable real sends (pair the app number `8859985492` in the OpenWA dashboard); without env it runs in demo-code mode. Codes expire in 5 min, 30 s resend cooldown, numbers stay verified 30 min.
- **Seller onboarding**: email + GSTIN compulsory and format-verified; WhatsApp defaults to the mobile number when blank (shown correctly in admin); **OTP gate** — the form only submits after WhatsApp verification. Business-type-specific fields, custom categories can be added, and a **live demand panel** updates per selected category. On submit: acknowledgement email, 12–48 h verification page with business summary, and a public **status tracker** (`/sell?status=<id>`). Admin approval auto-sends dashboard/business details by email.
- **Emails**: professional maroon/gold HTML via nodemailer for order placed, order status, seller welcome and seller approval. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` to go live (Gmail works); unconfigured = logged demo mode, never blocks checkout.
- **ETA engine** (`lib/eta.ts`): delivery estimate from pincode zone or GPS distance — making time (custom 1–2 days) + transit (1–5 days by distance). Navbar saves `distKm`; location picker uses `nearestHub`; "Cities we serve from" removed.
- **Catalogue**: Oxidised Silver, Pearl (Moti) and Kids categories (+9 products). Free delivery above **₹559**; automatic **₹50 off above ₹1,159** stacks with promos. Admin listing form **auto-detects** category/colour/name/sizes from an uploaded photo (file name + dominant colour) and supports full out-of-stock states (card ribbon, product page Notify-on-WhatsApp, admin stock PATCH).
- **Product pages**: "You may also like" shows 2 rows (10) then Show More up to 20 suggested sets under every product.
- **Support**: breakage tickets auto-verify genuine claims (photo size/dimensions/duplicate-hash checks) → replacement approved, broken piece stays with customer; post-submit page offers reorder / continue shopping.
- **Data isolation**: per-user vault in the store — each account's cart, orders, wishlist and addresses are stored separately and merged from guest on login.
- **Brand & polish**: designer "K" logo (`components/LogoMark.tsx` + generated app icons), cinematic splash, moving announcement marquee, redesigned Offers carousel with live photos, floating pill taskbar with raised AI-Match button, bottom cart pop-up bars, home last-viewed reminder pop-up, scroll-position restore when returning from a product, pure-English UI sweep (no Hinglish strings in English mode), admin sidebar + "needs attention" dashboard, and admin is no longer linked from the customer app.


## V10 — QR fix, home mobile polish, admin power tools, auto cart reminders

- **Order QR fixed**: QR now encodes only the tracking URL (`/order/<id>`) — scanners were showing `%20…` codes from trailing plain text.
- **Home (phone-first)**: announcement marquee is now a rounded pill with shadow; Offers carousel is slimmer on mobile and product photos blend into the gradient (masked edge, no hard seam); seller strip text is pure English with a soft-blended photo; the 4 promise cards are **icon-only in one row on mobile** and one row with text on desktop; category rail is compact (smaller thumbs, "Lehenga Match" short label on mobile).
- **Admin**: real logout (clears PIN + reloads to the PIN screen), crash guards on audit/customer data, English labels throughout; order **item names link straight to the product page**; per-order **"Images ZIP" download** (one photo per item, ZIP named `Order-<id>.zip`); customer CSV is now a full report — segment (VIP/Loyal/Repeat/New), total spent, MRP value, **offer/discount availed**, savings vs MRP, avg order value, items, cities/pincodes, payments, top category, last product (Excel-friendly with BOM).
- **Automatic cart-waiting WhatsApp reminders**: storefront enrols a signed-in customer's phone while the cart has items (`/api/cart-reminders`, auto-cancels when the cart empties); Vercel Cron (`vercel.json`, daily 03:00 UTC) hits `/api/cron/cart-reminders` (guarded by `CRON_SECRET`) and sends the reminder from the business WhatsApp via OpenWA every 2 days. Enrolments persist in Supabase `khanak_cart_reminders` with an in-memory fallback. Until OpenWA is configured, reminders stay queued (demo-safe).
- **Admin — WhatsApp OTP panel (Super Admin, Overview)**: gateway LIVE/DEMO status, env-key checklist (`OPENWA_BASE_URL/APP_SLUG/API_KEY`, `CRON_SECRET`), OTP sent/verified/failed counts, reminder enrolments/sent/due, recent OTP activity, and a **Send test OTP** button.
- **Gemini key: not needed** — shade matching is colour-science based (`lib/aiMatch.ts`), no external AI API is used anywhere.

## V12 — App opening exactly like the reference video ("app design 1")

Studied the Drive video frame-by-frame (two reference reels: four static login styles + one animated splash→login opening) and rebuilt Khanak's first-run opening to match the animated one, in Khanak's maroon+gold:

- **Splash (`components/Splash.tsx`)**: flat solid brand screen → the two halves of the double-ring mark **fly in from opposite corners, rotating and settling** into the logo (K strokes draw, gold bangle dots pop) → the lockup shifts left as the plain **khanak** wordmark slides in beside it → **diagonal clip-path wipe** exits into the app (~3.4s, tap to skip, reduced-motion respected).
- **Login screen (`components/AuthScreen.tsx`)**: layered **flowing wave header** (deep maroon → burgundy → crimson → gold sheen, gentle drift) with logo + wordmark top-left and the language pill top-right, **"Welcome Back"** headline, then a white sheet sliding up over the waves with underline Email/Password fields (eye toggle), **Forgot password?** (now functional — sets a new password for the on-device account via `resetPasswordLocal` in `lib/auth.ts`), pill **Log in** button, **"or continue with"** row (Google · WhatsApp OTP toggle · shade-match camera · guest), and **"New here? Create account"** switch link. All previous flows preserved: email login/signup, Google, optional WhatsApp OTP (never compulsory), guest browse.
- **Sign-up screen**: Back pill + **"Create Something New"** headline on the waves, overlapping white card with Full name / Email / Mobile (optional) / Password / **Confirm password**, pill **Create account** button, same continue row, "Already have an account? Login" switch. Login↔signup cross-slide like the video.
- **Boot flow (`app/page.tsx`)**: splash now goes **straight to the login opening** (then app) — the old marketing Landing step is out of the first-run path (component kept in repo, unused); splash/login still run only on first visit, persisted via `splashSeen`/`guestMode`.
- **V13 — Logout made findable**: customer logout was buried deep in the account modal (and hidden entirely for guests). Account tab now opens with a session card — avatar initial + name/email (or phone for OTP users) with a **Log out** button (two-tap confirm, clears the cart-reminder enrolment + OTP-verified flag, returns to the login/opening screen with a toast); guests see **Browsing as guest** with a **Log in** button to the same screen.
- **V14 — Mobile bottom UI fixes**: the floating cart bar sat at `bottom-4` underneath the mobile taskbar (covered by it) — now pinned **just above the taskbar** with `calc(5.2rem + env(safe-area-inset-bottom))` clearance (desktop unchanged). Centre AI-Match button no longer tilts forever (its `floaty` animation rotated ±4°) and is bigger (60px gold disc, 26px camera, straight and bottom-aligned). Same notch-safe clearance applied to the home toast (it previously jumped onto the taskbar at sm widths), the "cart is waiting" recent-pop card (was stacking on the cart bar on mobile AND desktop), the subpage cart pill, and the product-page sticky buy bar (was flush-overlapping the taskbar on notched phones). Page bottom padding raised everywhere the taskbar overlays content (home pb-36, product pb-44, shop/cart/checkout/gift-boxes/ai-match/my-orders/order pb-32, sell pb-32). Removed dead `xs:` classes from the tabbar (no xs breakpoint exists).
- **V15 — Landing page restored**: the V12 boot change accidentally dropped the landing render branch while `nextBoot()` still returned `'landing'`, so first-time visitors fell through straight into the app (skipping landing AND login). Landing is back in the opening flow — splash → landing → Start/Photo-Match → login/app — gated by a new one-time `welcomeSeen` flag (persisted in the store) so every existing visitor sees the landing page once after this deploy, then returns to the normal straight-into-app behaviour.
