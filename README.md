# JoVE Insights

An engagement analytics platform for science-video education — a focused demo that
turns fragmented usage data into two instructor- and library-facing views.

> Demonstration environment. All numbers are generated client-side from a single
> seeded mock-data module — there is no backend, no auth, and no live API calls.

## The two roles

A toggle in the top navigation switches between:

- **Faculty** — _"Are my students actually learning from what I assigned?"_
  Class overview KPIs, a sortable per-student roster (click a row for a slide-over
  with per-video detail), a video drop-off retention curve, and concept-mastery
  bars that highlight the weakest topic. Filter by course, assigned video, and
  time window — every chart and table updates live.

- **Librarian** — _"Can I justify the renewal?"_
  Headline KPIs (active users, watch hours, licensed content used, YoY growth),
  a 12-month engagement trend, usage by department, a renewal-summary card with a
  one-click **Export summary**, and an underused-collections upsell callout.

## Tech

Next.js (App Router) · TypeScript · Tailwind CSS · Recharts · lucide-react.
All state lives in React (`useState` / `useMemo`).

## Project layout

```
app/            App Router entry, layout, global styles, icon
components/      StatCard, ChartCard, StudentDrawer, RoleToggle, Toast, …
lib/             mockData.ts (single seeded source of truth), types, status helpers
```

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Deploy (Vercel, zero config)

Import the repository at [vercel.com/new](https://vercel.com/new) — Vercel
auto-detects Next.js and deploys on the free Hobby tier with no configuration.
Or from the CLI:

```bash
npm i -g vercel
vercel            # preview
vercel --prod     # production
```
