# Little Learners: LKG & UKG learning story platform

Animated learning stories for LKG & UKG kids (alphabets, numbers, colours, shapes, animals, good habits), sold as a **one-time lifetime pack** to families and schools.

- **Home page = the stories.** Every category is a heading with its stories in a horizontal row; each card auto-plays its **free 1-minute preview** (muted, only while on screen).
- **Reels-style player.** Tapping a story opens a full-screen portrait player: swipe up/down between stories, tap to pause, **double-tap or ♥ to like**, **comment** (anyone, Instagram-style sheet) and **share** straight to WhatsApp.
- **Visitors** watch the first minute, then see "Unlock all stories". **Members** get the full video in the same player.
- **Previews are automatic.** The admin uploads only the full video; the server cuts the first 60 seconds into the public preview (and grabs a thumbnail frame if none is uploaded).
- **WhatsApp shares** open `/story/:id`, which plays that story's preview in the player.
- **Admin** manages categories, stories (portrait + landscape upload), **institutes with custom prices**, members, payments, comments and settings.

Stack: React + Vite + Tailwind CSS (client), Node + Express + MongoDB (server), Razorpay payments. Fonts: Poppins and Montserrat.

---

## 1. Requirements

- Node.js 20+
- MongoDB (local, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- Razorpay account: API keys from *Dashboard → Account & Settings → API Keys* (use **Test mode** keys first)

## 2. Setup

```bash
# Server
cd server
npm install
cp .env.example .env        # then fill in MONGO_URI, JWT_SECRET, Razorpay keys, ADMIN_* values
npm run seed:admin          # creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev                 # API on http://localhost:5000

# Client (new terminal)
cd client
npm install
npm run dev                 # site on http://localhost:5173
```

Log in at `/login` with the admin email. You'll land on `/admin`.

## 3. First steps as admin

1. **Settings**: set the site name, the default lifetime price and the support WhatsApp number.
2. **Categories**: create collections (e.g. *Alphabet Adventures*). A cover image is optional.
3. **Stories**: upload each story's **portrait (9:16)** file (recommended, used by the reels player) and optionally a **landscape (16:9)** one. The free 1-minute preview and a thumbnail are created automatically.
   - Stories uploaded before automatic previews: run `npm run previews` in `server/` once (`-- --all` rebuilds every preview).
4. **Institutes**: add each school with a **code** and **custom price**. Click **Link** to copy its signup link (`https://yoursite.com/?institute=CODE`) and send it to the school: checkout opens with their price already applied. Students can also type the code at checkout.
5. **Members / Payments**: see every member (email, phone, institute, amount, payment ID, stories watched, last login), export to CSV, disable accounts or reset passwords.

## 4. How the flows work

| Flow | Detail |
|---|---|
| Purchase | Visitor fills name, email, WhatsApp number and password (plus an optional institute code) → Razorpay checkout → server verifies the signature → account created → auto-login to the dashboard. |
| Login | Email + password chosen at purchase. One purchase per email; buying again is blocked. |
| Video protection | Full videos live in `server/uploads/private` and are **never** served as public files. They stream through `/api/stream/...` with a short-lived signed token, only to members. Previews and thumbnails are public. |
| Watched | A story is marked watched automatically at 90% (or manually with the button). |
| WhatsApp share | Shares `/story/:id`. Non-members watch the 1-minute preview, then see "Unlock"; members get the full story. |
| Likes | Anyone can like (members by account, visitors by an anonymous browser id). One like per viewer per story. |
| Comments | Anyone can comment (visitors give a name). Max 5 per minute per viewer. Admin deletes under **Comments**. |

## 5. Project structure

```
server/src
  config/        env + database
  models/        User, Category, Video, Institute, Order, Review, Progress, Setting
  middleware/    auth (member/admin), uploads (multer), errors
  controllers/   auth, public, payment, library (member), review, admin/*
  routes/        one file per area
  utils/         tokens, file paths, helpers
client/src
  api/           fetch client + all API calls
  context/       AuthContext, CheckoutContext
  components/    common/, layout/, landing/, video/, reviews/, checkout/, admin/
  pages/         public pages, user/ (member), admin/
  index.css      theme colours (purple + sunshine yellow): change them here
```

## 6. Going live

- Switch to Razorpay **Live** keys in `server/.env`.
- Build the client: `cd client && npm run build`, then host `client/dist` (Netlify, Vercel, Nginx…). Set `VITE_API_URL` to your API URL before building, and route all paths to `index.html` (SPA fallback).
- Run the server with `npm start` (PM2 or similar) and set `CLIENT_URL` to your site's URL (CORS).
- **Video storage on Cloudflare R2** (required on free hosts, whose disks are wiped on restart): create an R2 bucket and an API token with *Object Read & Write*, set `STORAGE=r2` and the `R2_*` values in `server/.env`, then run `npm run migrate:r2` once to copy existing files. Members' players and preview images then load directly from R2 (the server only checks access), so video traffic doesn't use your server's bandwidth.
- With `STORAGE=local`, back up `server/uploads/` (it holds all videos).
