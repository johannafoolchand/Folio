![FOLIO — Personal Finance Dashboard](./folio-banner.svg)

# FOLIO ✦

### Your personal finance space | Budget · Bills · Savings

FOLIO is a personal finance dashboard designed to bring everyday money management into one calm, clear and beautifully organised space.

Track your monthly budget, keep an eye on upcoming bills, organise subscriptions and follow your savings goals — all from one place.

---

## ✦ Features

| Area | What it brings together |
| --- | --- |
| Overview | Monthly income, expenses and available balance |
| Invoices | Bill tracking, due dates and payment status |
| Calendar | A clear view of upcoming payment deadlines |
| Budget | Monthly spending limits and category breakdown |
| Subscriptions | Recurring payments in one place |
| Savings | Personal goals and progress tracking |
| Documents | A dedicated space for invoice PDFs |

## ✦ Tech stack

**Frontend:**  
React · TypeScript · Vite · CSS

**Data & services:**  
Supabase · PostgreSQL · Supabase Storage

**Visualisation:**  
Recharts · Lucide

## ✦ Project structure

```text
Folio/
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── styles.css
│   └── supabase.ts
├── supabase/
│   └── schema.sql
├── .env.example
├── index.html
├── package.json
└── vite.config.ts
```

## ✦ Getting started

### 1. Install dependencies

```bash
npm install
npm run dev
```

### 2. Configure Supabase

Create a Supabase project, then copy `.env.example` to `.env.local` and add your project URL and publishable/anon key.

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

### 3. Set up the database

Run `supabase/schema.sql` in the Supabase SQL Editor. Create a **private** Storage bucket named `folio-invoices`.

Never put the Supabase `service_role` key in frontend code.

## ✦ Current status

The repository currently contains the first UI prototype, project configuration and initial Supabase schema.

**Available in this starter:** dashboard layout, sample finance data, navigation states and visual components.

**Next development steps:** authentication, persistent user data, real PDF uploads, invoice data extraction with user review, reminders and cloud synchronisation.

> The figures displayed in the current dashboard are sample data, not connected to a real bank account.

## ✦ Project direction

FOLIO is being built around a simple idea: financial organisation should feel clear, reassuring and easy to maintain.

---

<sub>Made with care ✦ FOLIO — Personal Finance</sub>
