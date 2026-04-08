# 🏅 Olympic Games Dashboard

An Angular application that visualises Olympic medal performance by country. Users can explore aggregate medal counts on a dashboard, then drill down into per-country statistics with a historical medal chart.

---

## Table of contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Error handling](#error-handling)
- [Tech stack](#tech-stack)

---

## Screenshots

> Place your screenshots in `src/assets/images/screenshots/`.

| Page | Desktop | Mobile |
|---|---|---|
| Dashboard | `dashboard-desktop.png` | `dashboard-mobile.png` |
| Country detail | `country-desktop.png` | `country-mobile.png` |
| Not found | `not-found-desktop.png` | `not-found-mobile.png` |

---

## Features

- **Dashboard** — interactive pie chart of medals per country. Click a slice to navigate to the country detail page.
- **Country detail** — line chart of medals over time, plus key stats (entries, medals, athletes).
- **Responsive** — layout adapts to mobile screens via CSS media queries.
- **Error handling** — loading state, data-fetch error, empty-data state, unknown URL, invalid country ID.
- **Back navigation** — dedicated back button on the detail page.

---

## Prerequisites

| Tool | Minimum version |
|---|---|
| [Node.js](https://nodejs.org/) | 18.x |
| [npm](https://www.npmjs.com/) | 9.x |
| [Angular CLI](https://angular.dev/tools/cli) | 18.x |

Install Angular CLI globally if needed:

```bash
npm install -g @angular/cli@18
```

---

## Getting started

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd olympic-games-starter

# 2. Install dependencies
npm install

# 3. Start the development server
npm start
# → http://localhost:4200
```

### Other commands

```bash
npm run build   # Production build → dist/
npm test        # Unit tests (Karma + Jasmine, headless Chrome)
```

---

## Project structure

```
src/
├── assets/
│   └── mock/
│       └── olympic.json          ← mock data (5 countries, 3 editions each)
└── app/
    ├── core/
    │   └── services/
    │       └── olympic.service.ts   ← single data-access layer
    ├── models/
    │   ├── olympic.model.ts
    │   ├── participation.model.ts
    │   └── stat.model.ts
    ├── components/               ← reusable UI components
    │   ├── dashboard-header/     ← page title + stats list
    │   └── stat-card/            ← single label/value indicator
    ├── pages/                    ← routed components
    │   ├── home/                 ← dashboard (pie chart)
    │   ├── country/              ← country detail (line chart)
    │   └── not-found/            ← 404 page
    ├── app-routing.module.ts
    ├── app.module.ts
    └── app.component.ts
```

Full architecture details: [`ARCHITECTURE.md`](./ARCHITECTURE.md)

---

## Routing

| URL | Page |
|---|---|
| `/` | Dashboard |
| `/country/:id` | Country detail |
| `/not-found` | Not found |
| `**` | Redirect → `/not-found` |

---

## Error handling

| Scenario | Behaviour |
|---|---|
| Unknown URL | Redirect → `/not-found` |
| Non-numeric country ID (`/country/abc`) | Redirect → `/not-found` |
| Country ID not found (`/country/999`) | Redirect → `/not-found` |
| HTTP error (network, server failure) | Friendly message on dashboard; redirect on detail page |
| Empty dataset | Dedicated empty-state message on dashboard |

No raw technical error messages are ever displayed to the user.

---

## Tech stack

| Library | Version | Usage |
|---|---|---|
| [Angular](https://angular.dev) | 18 | Framework |
| [Chart.js](https://www.chartjs.org/) | 4 | Pie chart & line chart |
| [RxJS](https://rxjs.dev/) | 7 | Reactive data flow, observable cleanup |
| [TypeScript](https://www.typescriptlang.org/) | 5.4 | Static typing (no `any`) |
