# KALU Portal — Your Real Online Shop

This is the deploy-ready version of KALU: a public website where customers can explore
products and place orders, plus a private admin area where **you** (the owner) check
orders, see each customer's name, phone and delivery address, and manage products,
prices, collections and stock.

- **Customers see:** Home, Shop (with search and filters), product pages, bag, checkout, order tracking
- **Only you see:** `/admin` — log in with your own email and password to manage everything
- **Money:** Prices in LKR. Payment is **Cash on Delivery** or **Bank Transfer** only.
  The website never asks customers for card numbers.
- **Design:** Charcoal `#202322`, Champagne Gold `#C6A36B`, Deep Emerald `#123D32`, Warm Ivory `#F2EDE3`.
  Men-led, with Linen Shirts, Linen Pants, Gurkha Pants, Baggy Pants, Slim Fit and Vintage styles —
  *"Anyone Can Style."*

You do **not** need to know coding. Follow the steps below in order. The whole setup is free
to start (Supabase and Vercel both have free plans).

---

## Step 1 — Create your free shop database (Supabase)

1. Go to **supabase.com** and sign up (you can use your Google account).
2. Click **New project**. Give it a name like `kalu`, choose a strong database password
   (save it somewhere safe — you may need it later), pick the region closest to Sri Lanka
   (for example *Singapore*), and click **Create new project**. Wait about 2 minutes.
3. In the left menu, click **SQL Editor**, then **New query**.
4. Open the file `supabase/schema.sql` from this project, copy **all** of it, paste it into
   the query box, and click **Run**. You should see "Success".
   This creates your products, collections, orders tables and loads demo products.
5. Create **your admin login**: in the left menu click **Authentication → Users → Add user**.
   Enter **your email** and a **strong password**, and create the user.
   This is the login you will use at `/admin`. Do not share it with anyone.
6. Get your two keys (you need them in Step 2):
   **Project Settings (gear icon) → API**. Copy:
   - **Project URL**
   - **anon public** key

## Step 2 — Put the website online (Vercel)

1. Put this project folder on **GitHub** first (free account at github.com):
   create a new repository called `kalu-portal` and upload all these files
   (a developer can help with this one step, or use GitHub Desktop — it is a free app
   that uploads a folder with a few clicks).
   ⚠️ Never upload a file called `.env.local` — it contains secrets.
2. Go to **vercel.com**, sign up, and click **Add New → Project**. Choose your
   `kalu-portal` repository and click **Import**.
3. Before you click Deploy, open **Environment Variables** and add these two,
   using the values you copied from Supabase in Step 1:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase **Project URL** |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase **anon public** key |

4. Click **Deploy**. Wait a few minutes. Vercel will give you a public link like
   `kalu-portal.vercel.app` — **that is your shop's address.** Anyone can open it.

## Step 3 — Log in as the owner and run your shop

1. Open `your-link.vercel.app/admin` and log in with the email and password
   you created in Supabase (Step 1, point 5).
2. **Add / change products:** go to **Products**. You can edit the demo products
   (change the name, price in LKR, photo link, colours, sizes and stock), delete them,
   or add your real products with **Add a product**.
   Products with 5 or fewer in stock show a **LOW STOCK** warning.
3. **Collections:** go to **Collections** to edit Essentials, Afterhours, Form and
   Experimental, or add new ones.
4. **Check orders:** go to **Orders**. Click any order to see the customer's
   **name, phone number, full delivery address**, what they ordered, and whether they
   chose Cash on Delivery or Bank Transfer.
5. **Send the product:** pack the items, then set the order status in this order —
   **pending → confirmed → dispatched → delivered** — so you always know what has been sent.
   Customers can check their own status on the **Track Order** page using their order
   code and phone number.
6. **Delivery fee:** go to **Settings** to change the fee charged on every order
   (it starts at LKR 450).

## Running it on your own computer (optional)

```bash
npm install
cp .env.example .env.local   # then paste your two Supabase values into .env.local
npm run dev                  # open http://localhost:3000
```

---

## What you need later (not needed to launch)

- **Your own web address (domain):** for example `kalu.lk`. You buy this from a domain
  seller, then connect it in Vercel under **Project → Settings → Domains**. Vercel shows
  you the exact steps on that page.
- **Card / online payments:** right now the shop takes Cash on Delivery and Bank
  Transfer only. If you later want customers to pay by card online, you will need an
  account with a payment provider that supports Sri Lankan businesses, and a developer
  to connect it. No payment provider is connected in this version, on purpose.
- **Real product photos:** the demo products use sample photo links. Replace each
  product's *Image URL* in Admin with links to your own photos (for example from
  Cloudinary's free plan).
- **KALU Intelligence questionnaires** (TONE / FIT / FABRIC / STYLE): the database
  already has a `style_profiles` table ready; the questionnaire pages are a planned
  next phase.

## Safety notes

- Your Supabase keys live only in Vercel's Environment Variables (and your own
  `.env.local` file). Never paste the **service_role** key into the website code,
  and never share your admin password.
- Customer order details (names, phones, addresses) are only visible to you when
  you are logged in to `/admin`.
