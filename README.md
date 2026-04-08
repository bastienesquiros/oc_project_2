# 🏅 Olympic Games Dashboard

An Angular 18 application that visualises Olympic medal performance by country. Users can explore aggregate medal counts on a dashboard, then drill down into per-country statistics with a historical medal chart.

---

## Features

- **Dashboard** — pie chart interactif des médailles totales par pays. Cliquer sur une part redirige vers la page détail du pays.
- **Page détail pays** — line chart de l'évolution des médailles par édition, accompagné de 3 KPIs : nombre de participations, total médailles, total athlètes.
- **Navigation par nom de pays** — les URLs sont lisibles (`/country/france`) et saisies manuellement. Un nom inconnu redirige vers la page 404.
- **États de chargement** — skeleton animé pendant le fetch, message d'erreur friendly si la requête échoue, message dédié si les données sont vides.
- **Page 404** — affichée pour toute URL inconnue ou pays inexistant, avec lien de retour.
- **Responsive** — 3 breakpoints : desktop (≥1200px), tablette (768–1199px), mobile (≤767px).
- **Accessibilité de base** — `role="img"` + `aria-label` sur les graphiques, `role="alert"` sur les erreurs, focus visible sur tous les éléments interactifs.

---



| Tool | Minimum version |
|---|---|
| [Node.js](https://nodejs.org/) | 18.x |
| [npm](https://www.npmjs.com/) | 9.x |
| [Angular CLI](https://angular.dev/tools/cli) | 18.x |

```bash
npm install -g @angular/cli@18
```

---

## Getting started

```bash
git clone <your-repo-url>
cd olympic-games-starter
npm install
npm start        # → http://localhost:4200
```

```bash
npm run build    # production build → dist/
npm test         # unit tests (Karma + Jasmine, headless Chrome)
```

---

## Screenshots

| Page | Preview |
|---|---|
| Dashboard | ![Dashboard](src/assets/images/screenshots/dashboard.png) |
| Country detail | ![Country detail](src/assets/images/screenshots/country.png) |
| Not found | ![Not found](src/assets/images/screenshots/notfound.png) |

---

For architecture, routing, data model, error handling and component details → [`ARCHITECTURE.md`](./ARCHITECTURE.md)

