# Expense Tracker

A modern, professional, responsive expense tracker with a premium SaaS-style UI. Built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and a **FastAPI backend**.

## Backend integration

The frontend talks to the Expense Tracker API via a Next.js proxy to avoid CORS issues:

| Client path | Proxied to |
|-------------|------------|
| `/api-backend/*` | `http://127.0.0.1:8000/*` |

Configure with `.env.local` (see `.env.example`):

```env
BACKEND_URL=http://127.0.0.1:8000
```

Start the API server first, then the frontend:

```bash
# Terminal 1 — backend (your FastAPI app)
uvicorn main:app --reload

# Terminal 2 — frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). API docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### Integrated endpoints

- `GET/POST /expenses`, `PUT/DELETE /expenses/{id}` — expenses CRUD
- `GET /dashboard/summary` — dashboard stat cards
- `GET /dashboard/recent` — recent transactions table
- `GET /dashboard/category-summary` — category donut & analytics
- `GET /categories` — category filter dropdown
- `GET /expenses/filter/month` — monthly charts (analytics & reports)

## Features

- **Responsive shell** — sticky glass sidebar on desktop, slide-in drawer on mobile, sticky top bar with search, notifications, profile menu and a dark/light theme switcher.
- **Dashboard** — summary cards (total expenses, monthly spending, average spend, total transactions) with icons, trend indicators and soft gradients, plus a monthly line chart, category donut chart, weekly bar chart and a recent transactions table.
- **Expenses** — searchable, filterable (category + date) and sortable table with an animated "Add Expense" modal.
- **Categories** — beautiful category cards showing totals and counts, with an "Add Category" modal (icon + color picker).
- **Analytics** — year-over-year comparison, spending by category, expense trends and top spending categories.
- **Reports** — report generator (period + format), live preview chart and a saved reports list.
- **Settings** — profile info, currency selector, language selector, theme toggle and notification preferences (persisted to `localStorage`).

All charts are dependency-free, hand-built SVG/CSS components. Icons use [lucide-react](https://lucide.dev).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm start       # serve the production build
```

## Project structure

```
app/
  layout.tsx            # root layout: theme provider, app shell, no-flash theme script
  page.tsx              # dashboard
  expenses/             # expenses table + filters
  categories/           # category cards
  analytics/            # insights & comparisons
  reports/              # report generator
  settings/             # preferences
components/
  layout/               # sidebar, topbar, app shell, theme toggle, nav config
  charts/               # line, bar and donut charts (custom SVG)
  ui/                   # modal, cards, badges, stat cards
  providers.tsx         # theme + settings context (persisted)
  add-expense-modal.tsx # reusable add-expense form
  icon.tsx              # lucide icon registry
lib/
  data.ts               # mock data
  types.ts              # shared types
  utils.ts              # currency/date formatting + aggregation helpers
```

> Data is mocked on the client for demonstration. Adding expenses/categories updates the current view in-session.
