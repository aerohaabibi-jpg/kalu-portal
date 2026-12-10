# KALU AI — Assessment, Architecture & Roadmap

Master spec: `KALU-AI-MASTER-SPEC.md` (provided by Haabishan, 2026-12-10).
This document answers the spec's instructions: what exists, what's missing,
the recommended architecture, the database design, and the phased roadmap.
Phase 1 foundation code is implemented alongside this plan.

## 1. What is already implemented (verified in this repo)

- **Storefront** (Next.js 14 + TypeScript + Tailwind): home, shop with
  search/filters, product pages, cart, checkout (COD / bank transfer, no card
  collection), order tracking by code + phone, About.
- **Owner admin** (`/admin`, Supabase Auth): dashboard, products CRUD,
  collections CRUD, orders with customer delivery details and status flow,
  delivery-fee settings.
- **Supabase schema** (`supabase/schema.sql`): `collections`, `products`
  (name, slug, description, category, style, gender, price_lkr,
  compare_at_lkr, image_url, colours[], sizes[], fabric, fit, care, stock,
  is_active, is_demo), `customers`, `orders`, `order_items`,
  `newsletter_subscribers`, `style_profiles` (tone/fit/fabric/style/report
  JSONB — reserved for KALU Intelligence), `settings`. RLS: public reads
  active products/collections/settings and can place orders; authenticated
  owner manages everything.
- **Live deployment**: GitHub → Vercel auto-deploy; Supabase keys via
  `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable).
- **Brand/design system**: dark forest theme; two approved poster styles
  (Halftone Print Series, Archive Plates); design rules recorded
  (natural body models, garment as specimen, signature styles).

## 2. What is missing (against the master spec)

- No AI chat interface, no AI API integration, no knowledge base files.
- No customer accounts (guest checkout only) → no saved personal profiles yet.
- `style_profiles` table exists but nothing writes to it (no questionnaires
  in the real portal yet).
- No owner-editable AI knowledge/rules storage; no feedback capture.
- No photo analysis, no virtual try-on (Phase 3/4, correctly deferred).
- Products still demo data until real stock is entered; product records have
  colours as names (no HEX codes yet), no per-product size-chart table.

## 3. Recommended architecture (matches the spec)

```
Customer website (chat widget "Ask KALU")
        │  POST /api/kalu-ai   (same origin, no keys in browser)
        ▼
Vercel server route (src/app/api/kalu-ai/route.ts)
        ├── reads ACTIVE products from Supabase (authoritative inventory)
        ├── loads KALU knowledge + owner rules (src/lib/kalu-ai/knowledge.ts,
        │   later: ai_knowledge table the owner edits in admin)
        └── calls the AI model API with a server-only key
            (KALU_AI_API_KEY, never NEXT_PUBLIC_*)
        ▼
Structured reply: text + real product cards (id, name, price, image)
```

- **Model**: OpenAI API (per owner's original brief), small fast model by
  default (`gpt-4o-mini` class) — a few cents per conversation; upgrade the
  model via `KALU_AI_MODEL` env var without code changes. The route is
  provider-shaped so the model can be swapped later.
- **No-key fallback**: until the owner adds `KALU_AI_API_KEY` in Vercel, the
  same endpoint answers with a transparent rule-based assistant (keyword +
  catalogue matching over real products, fabric/colour knowledge snippets).
  It never pretends to be the full AI. This respects the owner's spending
  boundary: zero AI cost until he chooses to switch it on.
- **Grounding**: the model only ever sees the real active catalogue fetched
  server-side and is instructed to never invent products, prices, sizes,
  colours or stock; out-of-stock items are labelled as such.
- **Privacy**: Phase 1 stores nothing about the customer. Profiles/photos
  (Phase 2/3) require explicit consent, RLS, and delete-my-data support.

## 4. Database additions (designed, in `supabase/kalu-ai.sql`)

- `ai_knowledge` — owner-editable knowledge/rules (category, title, body,
  is_active). The "trained by me" layer: Haabishan edits rows, the AI's
  system prompt includes active rows. RLS: public read of active rows is NOT
  needed; server reads with anon key only if policy allows — default:
  authenticated-only read/write, server route uses service access via the
  owner's authenticated context in admin; for the public chat route the
  knowledge is bundled in code until this table is enabled with a read
  policy for active rows (documented in the SQL comments).
- `ai_feedback` — thumbs up/down + comment per recommendation (Phase 2
  personalisation signal). Insert-only for public, owner reads.
- `style_profiles` already exists; Phase 2 adds customer auth linking.
- Product HEX colours: add `colour_hex` JSONB column later when real stock
  is entered (migration noted in the SQL file, commented out).

## 5. Roadmap

- **Phase 1 (implemented now)**: chat widget + secure API route + knowledge
  base in code + real-product grounding + rule-based fallback. Owner adds
  `KALU_AI_API_KEY` in Vercel when ready to switch on the full AI.
- **Phase 2**: customer accounts, saved style profiles, owner-editable
  `ai_knowledge` in admin ("train your AI" page), feedback learning,
  budget/occasion outfit building.
- **Phase 3**: photo-based colour analysis (with consent + uncertainty
  language), measurement-based fit recommendation, climate-aware fabric
  advice using location/season.
- **Phase 4**: visual outfit generation, virtual try-on, wardrobe assistant.

## 6. Owner decisions needed

1. Add an OpenAI API key in Vercel (`KALU_AI_API_KEY`) when ready to spend
   per-conversation — recommended only after the test order + real stock,
   per the owner's own spending boundary.
2. Run `supabase/kalu-ai.sql` in the Supabase SQL Editor when Phase 2 starts
   (not required for Phase 1).
3. Replace demo products with real stock so recommendations are real.
