# Notes d'architecture — Olympic Games App

## 1. Problèmes identifiés dans le starter code

### 🔴 Critiques

- **Appels HTTP dans les composants** — `HomeComponent` et `CountryComponent` injectaient `HttpClient` directement et dupliquaient l'URL du JSON mock.
- **Aucun typage** — `any` partout dans les `map()`, `reduce()`, et les types de retour HTTP.
- **Logique métier dans le composant** — calculs (total médailles, athlètes, années uniques) mélangés avec la construction des charts et l'affichage.

### 🟠 Importants

- **`console.log` de debug** oubliés dans `home.component.ts`.
- **Syntaxe `subscribe(fn, fn)` dépréciée** (RxJS 7+) — doit être remplacée par `subscribe({ next, error })`.
- **Double subscribe imbriqué** dans `CountryComponent` pour lire le paramètre de route puis charger les données — fragile et non réactif.

### 🟡 Mineurs

- Navigation (`router.navigate`) codée dans `buildPieChart()` au lieu d'une méthode dédiée.
- Variables nommées `i` dans les callbacks imbriqués (shadowing).
- Erreurs HTTP jamais affichées dans le template.
- Constructeur vide inutile dans `NotFoundComponent`.

---

## 2. Architecture mise en place

```
src/app/
├── core/
│   └── services/
│       └── olympic.service.ts       ← seul fichier autorisé à appeler HttpClient
├── models/
│   ├── olympic.model.ts
│   └── participation.model.ts
├── components/
│   └── stat-card/                   ← composant réutilisable label/valeur
├── pages/
│   ├── home/                        ← dashboard (pie chart)
│   ├── country/                     ← détail pays (line chart)
│   └── not-found/
├── app-routing.module.ts
├── app.component.ts
└── app.module.ts
```

### Rôle de chaque couche

**`models/`** — interfaces TypeScript qui reflètent la structure exacte du JSON. Zéro `any` dans le reste du code.

**`core/services/olympic.service.ts`** — singleton (`providedIn: 'root'`). Expose des `Observable<Olympic[]>` et les méthodes de calcul (`getTotalMedals`, `getTotalAthletes`, `getTotalJOs`). Les composants ne savent pas d'où viennent les données.

**`components/stat-card/`** — composant enfant réutilisable (`@Input() label`, `@Input() value`). Évite la duplication du markup entre `home` et `country`.

**`pages/`** — chaque composant se limite à : appeler le service, recevoir les données, alimenter le template. Pas de calcul, pas de HTTP.

### Design patterns appliqués

| Pattern | Où |
|---|---|
| **Singleton** | `OlympicService` via `providedIn: 'root'` |
| **SRP** (séparation des responsabilités) | Service pour les données, composant pour l'affichage |
| **Repository** (léger) | `OlympicService` abstrait la source des données |
| **Observer / Reactive** | `Observable` + `takeUntil(destroy$)` + `switchMap` |

---

## 3. Points de vigilance pour la suite

- **Intégration back-end** : un seul endroit à modifier — l'URL dans `OlympicService.getOlympics()`. Aucun composant ne changera.
- **`takeUntil(destroy$)` + `ngOnDestroy`** est en place dans chaque composant de page pour éviter les fuites mémoire.
- **`switchMap`** utilisé dans `CountryComponent` pour chaîner proprement le paramètre de route et l'appel service.
- Si un nouveau composant réutilisable émerge, il va dans `components/`. Pas besoin de créer ce dossier à l'avance pour tout.
