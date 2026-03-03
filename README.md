# ReactFormAndCo

Application web **React + TypeScript + Vite** qui combine :

- une **page de connexion** (mode démo),
- un **formulaire** pour créer des fiches “personnes”,
- un **tableau** pour consulter / trier / sélectionner / éditer / supprimer,
- une **carte Leaflet** pour choisir une position GPS et visualiser des marqueurs,
- un **mode clair/sombre** (Material UI).

## Aperçu des fonctionnalités

### Auth (démo)

- Accès protégé aux pages de l’application via une route protégée
- Connexion simple (pour la démo : tout identifiant non vide fonctionne)

### Gestion des personnes

- Ajout via formulaire : nom, prénom, âge, adresse, genre, coordonnées GPS
- Liste en tableau :
    - tri sur plusieurs colonnes (nom, prénom, âge, adresse, genre, GPS…)
    - sélection multiple + suppression en lot
    - édition via une fenêtre (dialog)
    - optimisation d’affichage sur de grosses listes (fenêtrage / “virtualisation” simple)

### Carte (Leaflet)

- Sélecteur GPS dans le formulaire : clic sur la carte pour choisir un point + marqueur déplaçable
- Carte “markers” : affiche toutes les personnes ayant des coordonnées GPS, avec popup d’infos

### UI / UX

- Design Material UI (MUI)
- Thème clair/sombre toggle depuis la barre de navigation

## Stack technique

- **React 19**
- **TypeScript**
- **Vite**
- **React Router**
- **Material UI (MUI)**
- **Leaflet + React-Leaflet**
- **ESLint**
- **Tauri 2** (desktop)

## Prérequis

- **Node.js** (version récente recommandée)
- **npm**
- (Pour le desktop) **Rust toolchain** + dépendances système Linux nécessaires à Tauri/WebKitGTK

## Commandes disponibles (npm)

> Toutes les commandes ci-dessous proviennent du `package.json`.

### Installation

```bash
npm install
```

### Vite (web)

#### Développement (serveur Vite)

```bash
npm run dev
```

Ouvrir l’URL affichée dans le terminal (souvent `http://localhost:5173`).

#### Build (production)

```bash
npm run build
```

> Exécute `tsc -b` puis `vite build`.

#### Prévisualiser le build

```bash
npm run preview
```

### Qualité (ESLint)

```bash
npm run lint
```

### Tauri (desktop)

#### Lancer l’app en mode dev (frontend + backend)

```bash
npm run tauri:dev
```

#### Builder l’app (bundling)

```bash
npm run tauri:build
```

#### Appeler le CLI Tauri (commande brute)

```bash
npm run tauri -- --help
npm run tauri -- info
```

## Où trouver les artefacts Tauri (Linux)

Après `npm run tauri:build`, les bundles se trouvent typiquement dans :

- `src-tauri/target/release/bundle/`

Exemple (paquet Debian) :

- `src-tauri/target/release/bundle/deb/*.deb`

### Installer et lancer le `.deb` (Ubuntu/Debian)

Installer :

```bash
sudo apt install -y ./src-tauri/target/release/bundle/deb/*.deb
```

Lancer (souvent) :

```bash
reactformandco
```

Si la commande n’existe pas, lister les fichiers installés :

```bash
dpkg -L reactformandco | grep -E '/usr/bin/|\.desktop$'
```

## Structure du projet (résumé)

- `src/pages/`
  - `LoginPage` : écran de connexion
  - `FormPage` : ajout d’une personne
  - `ListPage` : tableau récapitulatif
  - `MapPageWithMarkers` : carte avec marqueurs
- `src/components/`
  - Layout global (AppBar + navigation)
  - Formulaire personne + sélecteur de carte
  - Tableau des personnes (tri + sélection + édition)
- `src/contexts/`
  - Auth (démo)
  - People (état global + génération de données)
  - ThemeMode (light/dark)

## Notes

- L’authentification est volontairement **simplifiée** (démo). Pour un vrai projet, tu peux brancher une API (JWT,
  session, etc.).
- Les données “personnes” sont gérées côté front via un contexte React (pas de backend).

## Roadmap (idées d’amélioration)

- Persistance (LocalStorage / IndexedDB / API REST)
- Recherche / filtres avancés dans le tableau
- Validation de formulaire plus complète (zod, yup…)
- Export CSV / import
- Gestion d’utilisateurs réelle

## Licence

TBD
```

Si tu veux, je peux aussi ajouter une mini-section “Commandes utiles Linux” (désinstaller le `.deb`, afficher les logs, trouver le `.desktop`, etc.).