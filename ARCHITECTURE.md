# Architecture — Olympic Games App

Application Angular affichant les performances olympiques par pays, construite autour d'une séparation stricte des responsabilités.

---

## Arborescence

```
src/app/
├── core/
│   └── services/
│       └── olympic.service.ts            ← seul point d'accès aux données
├── models/
│   ├── olympic.model.ts                  ← interface Olympic
│   ├── participation.model.ts            ← interface Participation
│   └── stat.model.ts                     ← interface Stat (label / value)
├── components/
│   ├── dashboard-header/
│   │   ├── dashboard-header.component.ts ← titre + liste d'indicateurs
│   │   ├── dashboard-header.component.html
│   │   └── dashboard-header.component.scss
│   └── stat-card/
│       ├── stat-card.component.ts        ← indicateur unitaire
│       ├── stat-card.component.html
│       └── stat-card.component.scss
├── pages/
│   ├── home/                             ← dashboard (pie chart)
│   ├── country/                          ← détail pays (line chart)
│   └── not-found/                        ← page 404
├── app-routing.module.ts
├── app.component.ts
└── app.module.ts
```

---

## Composants

### `HomeComponent` — `pages/home/`

Affiche le tableau de bord principal :
- Texte introductif
- Nombre de pays participants + nombre de JOs couverts (via `DashboardHeaderComponent`)
- Pie chart des médailles par pays (cliquable → navigation vers la page pays par ID)
- États explicites : chargement, erreur, données vides

**Dépendances :** `OlympicService`, `Router`, `DashboardHeaderComponent`

---

### `CountryComponent` — `pages/country/`

Affiche le détail d'un pays sélectionné :
- Nom du pays (titre), nombre de participations, total médailles, total athlètes
- Line chart des médailles par année
- Bouton retour vers le dashboard
- Redirection vers `/not-found` si l'ID est invalide, le pays inexistant ou la requête en erreur

**Dépendances :** `OlympicService`, `ActivatedRoute`, `Router`, `DashboardHeaderComponent`

---

### `DashboardHeaderComponent` — `components/dashboard-header/`

Composant réutilisable affichant le titre d'une page et une liste d'indicateurs.

```typescript
@Input() title: string    // ex. "Medals per Country"
@Input() stats: Stat[]    // ex. [{ label: 'Number of JOs', value: 3 }]
```

Utilisé dans `HomeComponent` et `CountryComponent`. Itère sur `stats` via `*ngFor` pour déléguer le rendu à `StatCardComponent`.

---

### `StatCardComponent` — `components/stat-card/`

Composant enfant réutilisable. Affiche un indicateur `label / valeur`.

```typescript
@Input() label: string   // ex. "Number of medals"
@Input() value: number   // ex. 142
```

---

### `NotFoundComponent` — `pages/not-found/`

Page d'erreur. S'affiche pour toute URL inconnue (`**`) ou lors d'une redirection programmatique (`router.navigate(['not-found'])`).

---

## Service

### `OlympicService` — `core/services/olympic.service.ts`

**Singleton** (`providedIn: 'root'`) — une seule instance partagée dans toute l'application.

C'est le **seul fichier autorisé à appeler `HttpClient`**. Toutes les erreurs HTTP sont interceptées par `catchError` et remplacées par un message utilisateur friendly (pas de message technique exposé).

| Méthode | Retour | Description |
|---|---|---|
| `getOlympics()` | `Observable<Olympic[]>` | Charge la liste complète + catchError |
| `getCountryById(id)` | `Observable<Olympic \| undefined>` | Filtre un pays par ID numérique |
| `getCountryByName(name)` | `Observable<Olympic \| undefined>` | Filtre un pays par nom |
| `getTotalMedals(olympic)` | `number` | Somme des médailles toutes participations |
| `getTotalAthletes(olympic)` | `number` | Somme des athlètes toutes participations |
| `getTotalJOs(data)` | `number` | Nombre d'éditions uniques des JO |

---

## Modèles

```typescript
// participation.model.ts
interface Participation {
  id: number;
  year: number;
  city: string;
  medalsCount: number;
  athleteCount: number;
}

// olympic.model.ts
interface Olympic {
  id: number;
  country: string;
  participations: Participation[];
}

// stat.model.ts
interface Stat {
  label: string;
  value: number;
}
```

---

## Routing

| URL | Composant | Notes |
|---|---|---|
| `/` | `HomeComponent` | Dashboard principal |
| `/country/:id` | `CountryComponent` | Détail pays par ID numérique |
| `/not-found` | `NotFoundComponent` | Page d'erreur nommée |
| `**` | redirect → `/not-found` | Toute URL inconnue |

---

## Gestion des erreurs

| Cas | Comportement |
|---|---|
| URL inconnue (`/foo/bar`) | Redirect → `/not-found` via `redirectTo` |
| ID non numérique (`/country/abc`) | Redirect → `/not-found` (guard dans `CountryComponent`) |
| ID inconnu (`/country/999`) | Redirect → `/not-found` (service retourne `undefined`) |
| Erreur HTTP (réseau, 500…) | `catchError` dans le service → message friendly dans `HomeComponent`, redirect dans `CountryComponent` |
| Données vides (`[]`) | État `isEmpty` dans `HomeComponent` → message dédié |

---

## Gestion des observables

- Tous les `subscribe` utilisent la syntaxe objet `{ next, error }` (non dépréciée)
- Les subscriptions sont nettoyées via le pattern `takeUntil(destroy$)` + `ngOnDestroy`
- `CountryComponent` utilise `switchMap` pour chaîner le paramètre de route et l'appel service

---

## Préparation à un back-end API REST

Aujourd'hui les données proviennent de `assets/mock/olympic.json`. Lors du branchement sur une API REST, **un seul fichier change** :

```typescript
// core/services/olympic.service.ts
private readonly olympicUrl = 'https://api.olympic-games.com/v1/olympics';
```

`HomeComponent`, `CountryComponent` et tous les autres consommateurs **ne changent pas**.

