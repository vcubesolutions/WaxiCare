# 💉 WaxiCare

**WaxiCare** is a modern SaaS vaccination reminder platform for newborn babies and parents. Built with React + Vite, Tailwind CSS, and Supabase.

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. In your Supabase dashboard → **SQL Editor**, paste and run the contents of `supabase/schema.sql`.
3. In Supabase → **Authentication → Providers**, enable:
   - **Email** (enabled by default)
   - **Google** (add your OAuth credentials from Google Cloud Console)

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Find these in Supabase → **Project Settings → API**.

### 4. Run the dev server

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 📁 Project Structure

```
WaxiCare/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ProtectedRoute.jsx   # Auth guard
│   │   └── Sidebar.jsx          # Dashboard sidebar
│   ├── context/
│   │   └── AuthContext.jsx      # Supabase auth provider
│   ├── lib/
│   │   └── supabase.js          # Supabase client
│   ├── pages/
│   │   ├── Landing.jsx          # Public landing page
│   │   ├── Login.jsx            # Email + Google login
│   │   ├── Signup.jsx           # Registration
│   │   ├── ForgotPassword.jsx   # Password reset
│   │   ├── Dashboard.jsx        # Main dashboard
│   │   └── BabyRegistration.jsx # Add new baby form
│   ├── App.jsx                  # Routes
│   ├── main.jsx                 # Entry point
│   └── index.css                # Tailwind base styles
├── supabase/
│   └── schema.sql               # Database schema + RLS policies
├── .env.example
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## 🏗️ Tech Stack

| Layer      | Technology                   |
|------------|------------------------------|
| Frontend   | React 18 + Vite              |
| Styling    | Tailwind CSS 3               |
| Routing    | React Router v6              |
| Backend    | Supabase (Auth + PostgreSQL) |
| Icons      | Lucide React                 |
| Toasts     | React Hot Toast              |

---

## 🔐 Authentication

- **Email/Password** login and signup with email confirmation
- **Google OAuth** via Supabase Auth
- **Forgot Password** with email reset link
- Protected routes redirect unauthenticated users to `/login`
- Row-Level Security (RLS) ensures users only see their own data

---

## 📊 Database Schema

### `babies` table

| Column       | Type        | Description                    |
|--------------|-------------|--------------------------------|
| id           | uuid (PK)   | Auto-generated UUID            |
| user_id      | uuid (FK)   | References `auth.users`        |
| parent_name  | text        | Parent / guardian name         |
| baby_name    | text        | Baby's name                    |
| dob          | date        | Baby's date of birth           |
| mobile       | text        | Mobile number (10-digit)       |
| whatsapp     | text        | WhatsApp number                |
| email        | text        | Email for reminders            |
| created_at   | timestamptz | Auto-set on insert             |
| updated_at   | timestamptz | Auto-updated on change         |

---

## 🏗️ Build for Production

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder to Vercel, Netlify, or any static host.

### Deploy to Vercel (recommended)

```bash
npm i -g vercel
vercel
```

Add your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in the Vercel dashboard.

---

## 📬 Reminder System

WaxiCare sends parents three reminders per vaccine: **7 days before**, **on the due date**, and **3 days after** (overdue). Each send is logged so the same reminder never goes twice on the same channel.

### Setup

1. **Run the schema extension** in Supabase SQL Editor:
   ```sql
   -- paste the contents of supabase/reminders.sql
   ```

2. **Create a Resend account** at [resend.com](https://resend.com), grab an API key, and verify a sending domain (or use Resend's `onboarding@resend.dev` test address while developing).

3. **Set Edge Function secrets:**
   ```bash
   supabase secrets set \
     RESEND_API_KEY=re_xxx \
     EMAIL_FROM='WaxiCare <reminders@yourdomain.com>' \
     APP_URL=https://your-app.vercel.app \
     CRON_SECRET=$(openssl rand -hex 32)
   ```

4. **Deploy the Edge Function:**
   ```bash
   supabase functions deploy send-vaccine-reminders --no-verify-jwt
   ```

5. **Schedule the daily cron** by pasting `supabase/cron.sql` into the SQL Editor — replace `PROJECT_REF`, `SERVICE_ROLE_KEY`, and `CRON_SECRET` with real values first.

### Testing

Manually invoke the function to verify wiring before the cron fires:

```bash
curl -X POST https://YOUR_PROJECT.functions.supabase.co/send-vaccine-reminders \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY" \
  -H "x-cron-secret: YOUR_CRON_SECRET"
```

The response contains `{ total, sent, skipped, failed, errors[] }`.

### Adding WhatsApp later

The Edge Function already has `sendWhatsApp` and `sendSms` stubs and a `channel` column on `reminder_log`. To enable WhatsApp:

1. Sign up with Twilio or WATI, add their API key as a secret.
2. Replace the body of `sendWhatsApp` in `supabase/functions/send-vaccine-reminders/index.ts`.
3. Flip `reminder_whatsapp = true` on the babies you want to receive WhatsApp.

No schema changes required.

---

## 🗺️ Roadmap

- [x] Email reminder automation (Supabase Edge Functions + Resend)
- [ ] WhatsApp reminder integration (via Twilio / WATI)
- [ ] Vaccine record tracking with completion marking
- [ ] PDF immunisation certificate export
- [ ] Multi-language support (Hindi, Tamil, Telugu)
- [ ] Pediatrician portal
- [ ] Reminder preferences UI (toggle channels per baby)

---

## 📄 License

MIT © WaxiCare
