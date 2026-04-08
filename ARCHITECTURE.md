# Architecture — Olympic Games App

Application Angular affichant les performances olympiques par pays, construite autour d'une séparation stricte des responsabilités.

---

## Arborescence

```
src/app/
├── services/
│   └── data.service.ts               ← seul point d'accès aux données
├── models/
│   ├── olympic.model.ts               ← interface Olympic
│   ├── participation.model.ts         ← interface Participation
│   └── stat.model.ts                  ← interface Stat (label / value)
├── components/
│   ├── header/
│   │   ├── header.component.ts        ← titre + liste d'indicateurs
│   │   ├── header.component.html
│   │   └── header.component.scss
│   └── stat-card/
│       ├── stat-card.component.ts     ← indicateur unitaire
│       ├── stat-card.component.html
│       └── stat-card.component.scss
├── pages/
│   ├── home/                          ← dashboard (pie chart)
│   ├── country/                       ← détail pays (line chart)
│   └── not-found/                     ← page 404
├── app.routes.ts                      ← tableau de routes
├── app.component.ts

```

---

## Composants

### `HomeComponent` — `pages/home/`

Affiche le tableau de bord principal :
- Texte introductif
- Nombre de pays participants + nombre de JOs couverts (via `HeaderComponent`)
- Pie chart des médailles par pays (cliquable → navigation vers `/country/:countryName`)
- États explicites : chargement, erreur, données vides

**Dépendances :** `DataService`, `Router`

---

### `CountryComponent` — `pages/country/`

Affiche le détail d'un pays sélectionné :
- Nom du pays (titre), nombre de participations, total médailles, total athlètes
- Line chart des médailles par année
- Bouton retour vers le dashboard
- Redirection vers `/not-found` si le pays est inexistant ou la requête en erreur

**Dépendances :** `DataService`, `ActivatedRoute`, `Router`, `DestroyRef`, `HeaderComponent`

---

### `HeaderComponent` — `components/header/`

Composant réutilisable affichant le titre d'une page et une liste d'indicateurs.

```typescript
title = input.required<string>()  // ex. "Medals per Country"
stats = input<Stat[]>([])         // ex. [{ label: 'Number of JOs', value: 3 }]
```

Utilisé dans `HomeComponent` et `CountryComponent`. Itère sur `stats` via `@for` pour déléguer le rendu à `StatCardComponent`.

---

### `StatCardComponent` — `components/stat-card/`

Composant enfant réutilisable. Affiche un indicateur `label / valeur`.

```typescript
label = input.required<string>()  // ex. "Number of medals"
value = input.required<number>()  // ex. 142
```

---

### `NotFoundComponent` — `pages/not-found/`

Page d'erreur. S'affiche pour toute URL inconnue (`**`) ou lors d'une redirection programmatique (`router.navigate(['not-found'])`).

---

## Service

### `DataService` — `services/data.service.ts`

**Singleton** (`providedIn: 'root'`) — une seule instance partagée dans toute l'application.

C'est le **seul fichier autorisé à appeler `HttpClient`**. Toutes les erreurs HTTP sont interceptées par `catchError` et remplacées par un message utilisateur friendly.

| Méthode | Retour | Description |
|---|---|---|
| `getOlympics()` | `Observable<Olympic[]>` | Charge la liste complète + catchError |
| `getCountryByName(name)` | `Observable<Olympic \| undefined>` | Filtre un pays par nom (insensible à la casse) |
| `getCountryById(id)` | `Observable<Olympic \| undefined>` | Filtre un pays par ID numérique |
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

Les routes sont définies dans `app.routes.ts` et configurées via `provideRouter(routes)` dans `main.ts`.

| URL | Composant | Guard |
|---|---|---|
| `/home` | `HomeComponent` | — |
| `/country/:countryName` | `CountryComponent` | `countryExistsGuard` |
| `/not-found` | `NotFoundComponent` | — |
| `**` | redirect → `/not-found` | — |

---

## Gestion des erreurs

| Cas | Comportement |
|---|---|
| URL inconnue (`/foo/bar`) | Redirect → `/not-found` via `redirectTo` |
| Pays inexistant (`/country/pays-inexistant`) | Redirect → `/not-found` (service retourne `undefined`) |
| Erreur HTTP (réseau, 500…) | `catchError` dans le service → message friendly dans `HomeComponent`, redirect dans `CountryComponent` |
| Données vides (`[]`) | État `isEmpty` dans `HomeComponent` → message dédié |

---

## Gestion des observables

- Tous les `subscribe` utilisent la syntaxe objet `{ next, error }` (non dépréciée)
- Les subscriptions sont nettoyées via `takeUntilDestroyed(this.destroyRef)`
- `CountryComponent` utilise `switchMap` pour chaîner le paramètre de route et l'appel service

---

## Signaux

L'état local des composants et les inputs display utilisent l'API Signal d'Angular.

---

## Préparation à un back-end API REST

Aujourd'hui les données proviennent de `assets/mock/olympic.json`. Lors du branchement sur une API REST, **un seul fichier change** :

```typescript
// services/data.service.ts
private readonly olympicUrl = 'https://api.olympic-games.com/v1/olympics';
```

`HomeComponent`, `CountryComponent` et tous les autres consommateurs **ne changent pas**.

