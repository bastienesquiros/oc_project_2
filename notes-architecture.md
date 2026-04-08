# Notes d'architecture — Olympic Games App

## 1. Problèmes identifiés dans le starter code

- **Appels HTTP dans les composants** — `HomeComponent` et `CountryComponent` injectaient `HttpClient` directement et dupliquaient l'URL du JSON mock.
- **Aucun typage** — `any` partout dans les `map()`, `reduce()`, et les types de retour HTTP.
- **Logique métier dans le composant** — calculs (total médailles, athlètes, années uniques) mélangés avec la construction des charts et l'affichage.
- **`console.log` de debug** oubliés dans `home.component.ts`.
- Navigation (`router.navigate`) codée dans `buildPieChart()` au lieu d'une méthode dédiée.
- Variables nommées `i` dans les callbacks, ce qui n'est pas très parlant.
- Erreurs HTTP jamais affichées dans le template.
- Constructeur vide inutile dans `NotFoundComponent`.
- Des warnings issus de linters qu'ils seraient bien de corriger pour respecter au maximum les principes Clean Code
- Des warnings dans la console lors du build

---

## 2. Architecture finale

```
src/app/
├── services/
│   └── data.service.ts        ← seul fichier autorisé à appeler HttpClient
├── models/
│   ├── olympic.model.ts
│   ├── participation.model.ts
│   └── stat.model.ts          ← interface Stat { label, value }
├── components/
│   ├── header/                ← HeaderComponent réutilisable (titre + KPIs)
│   └── stat-card/             ← StatCardComponent (un indicateur)
├── pages/
│   ├── home/                  ← dashboard (pie chart)
│   ├── country/               ← détail pays (line chart)
│   └── not-found/
```

### Rôle de chaque couche

**`models/`** — interfaces TypeScript qui reflètent la structure exacte du JSON. Zéro `any` dans le reste du code.

**`services/data.service.ts`** — singleton (`providedIn: 'root'`). Expose des `Observable<Olympic[]>` et les méthodes de calcul (`getTotalMedals`, `getTotalAthletes`, `getTotalJOs`). Intercepte les erreurs HTTP via `catchError` → message utilisateur friendly. Les composants ne savent pas d'où viennent les données.

**`components/header/`** — `HeaderComponent` réutilisable. Prend `@Input() title` et `@Input() stats: Stat[]`, itère avec `*ngFor` pour afficher les indicateurs via `StatCardComponent`.

**`components/stat-card/`** — `StatCardComponent` enfant. Prend `@Input() label` et `@Input() value`. Évite la duplication du markup entre `home` et `country`.

**`pages/`** — chaque composant se limite à : lire les params de route, appeler le service, alimenter le template. Pas de calcul, pas de HTTP direct.

### Design patterns appliqués

| Pattern | Où |
|---|---|
| **Singleton** | `DataService` via `providedIn: 'root'` |
| **SRP** (séparation des responsabilités) | Service pour les données, composant pour l'affichage |
| **Repository** | `DataService` abstrait la source des données |
| **Observer / Reactive** | `Observable` + `takeUntil(destroy$)` + `switchMap` |

