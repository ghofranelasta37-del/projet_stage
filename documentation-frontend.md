# Documentation Frontend

## Vue d'ensemble

Le frontend de l'application Gestionnaire de Tâches est une application React moderne construite avec Vite, utilisant Tailwind CSS v4 pour le styling et Axios pour les appels API. L'application supporte le mode sombre/clair et est entièrement traduite en français.

## Technologies utilisées

- **React** 19.2.0 - Bibliothèque JavaScript pour construire l'interface utilisateur
- **Vite** 7.2.4 - Outil de build et serveur de développement
- **Tailwind CSS** 4.1.18 - Framework CSS utilitaire
- **Axios** 1.13.2 - Client HTTP pour les requêtes API
- **@dnd-kit** - Bibliothèque pour le drag-and-drop (Kanban)

## Structure du projet

```
frontend/
├── src/
│   ├── components/          # Composants React
│   │   ├── Login.jsx        # Formulaire de connexion
│   │   ├── Register.jsx     # Formulaire d'inscription
│   │   ├── TaskList.jsx     # Liste principale des tâches
│   │   ├── TaskCard.jsx     # Carte de tâche (vue cartes)
│   │   ├── TaskListItem.jsx # Élément de liste (vue liste)
│   │   ├── TaskForm.jsx     # Formulaire de création/édition
│   │   ├── KanbanBoard.jsx  # Vue Kanban avec drag-and-drop
│   │   └── RemindersBanner.jsx # Bannière de rappels
│   ├── contexts/            # Contextes React
│   │   └── ThemeContext.jsx # Gestion du thème (clair/sombre)
│   ├── services/            # Services API
│   │   └── api.js           # Configuration Axios et services
│   ├── utils/               # Utilitaires
│   │   ├── dateUtils.js     # Fonctions de manipulation de dates
│   │   └── translations.js  # Fonctions de traduction
│   ├── App.jsx              # Composant principal
│   ├── main.jsx             # Point d'entrée de l'application
│   ├── index.css            # Styles globaux
│   └── App.css              # Styles spécifiques à l'application
├── package.json             # Dépendances et scripts
└── vite.config.js           # Configuration Vite
```

## Installation et démarrage

### Prérequis

- Node.js (version 18 ou supérieure)
- npm ou yarn

### Installation

```bash
cd frontend
npm install
```

### Développement

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

### Build de production

```bash
npm run build
```

Les fichiers de production seront générés dans le dossier `dist/`

### Prévisualisation du build

```bash
npm run preview
```

## Architecture

### Composants principaux

#### App.jsx
Composant racine qui gère :
- L'authentification utilisateur
- La navigation entre les vues (Login/Register/TaskList)
- Le thème (clair/sombre)
- L'en-tête avec informations utilisateur et boutons

#### TaskList.jsx
Composant principal pour la gestion des tâches :
- Affichage des tâches en trois modes : cartes, liste, Kanban
- Filtrage par statut, priorité, catégorie
- Recherche par titre ou description
- Tri par différents critères
- Gestion du formulaire de création/édition

#### TaskCard.jsx
Affiche une tâche sous forme de carte avec :
- Titre et description
- Badges de statut, priorité, catégorie
- Date d'échéance avec indicateurs visuels
- Boutons d'action (modifier, supprimer)
- Sélecteur de statut rapide

#### TaskListItem.jsx
Affiche une tâche sous forme d'élément de liste compact avec les mêmes fonctionnalités que TaskCard mais optimisé pour la vue liste.

#### KanbanBoard.jsx
Vue Kanban avec drag-and-drop :
- Colonnes par statut (À faire, En cours, Terminé, Annulé)
- Glisser-déposer pour changer le statut
- Utilise @dnd-kit pour la fonctionnalité de drag-and-drop

#### TaskForm.jsx
Formulaire compact pour créer ou modifier une tâche :
- Champs : titre, description, statut, priorité, catégorie, date d'échéance
- Validation côté client
- Mode modal avec overlay

#### RemindersBanner.jsx
Bannière d'alertes affichant :
- Tâches en retard
- Tâches à échéance proche (3 prochains jours)

### Contextes

#### ThemeContext.jsx
Gère le thème de l'application :
- Détection de la préférence système
- Persistance dans localStorage
- Application de la classe `dark` sur le document root
- Fonction `toggleTheme()` pour basculer entre les modes

### Services

#### api.js
Configuration Axios et services API :

**Configuration :**
- Base URL : `/api` (proxy vers `http://localhost:8000`)
- Headers par défaut : JSON
- Intercepteurs :
  - **Request** : Ajoute le token Bearer depuis localStorage
  - **Response** : Gère les erreurs 401 (déconnexion automatique)

**Services disponibles :**
- `taskService` : CRUD des tâches avec filtres
- `authService` : Authentification (login, register, logout, getCurrentUser)

### Utilitaires

#### dateUtils.js
Fonctions de manipulation de dates :
- `isOverdue()` : Vérifie si une tâche est en retard
- `isDueSoon()` : Vérifie si une tâche est à échéance proche
- `getDaysUntilDue()` : Calcule les jours jusqu'à l'échéance
- `formatDate()` : Formate une date en français

#### translations.js
Fonctions de traduction :
- `translateStatus()` : Traduit les statuts (to_do → À faire)
- `translatePriority()` : Traduit les priorités (high → Élevée)
- `translateCategory()` : Traduit les catégories (work → Travail)

## Fonctionnalités

### Authentification
- Inscription avec validation
- Connexion avec gestion d'erreurs
- Déconnexion avec nettoyage du localStorage
- Vérification automatique du token au chargement

### Gestion des tâches
- **Création** : Formulaire avec tous les champs
- **Lecture** : Affichage avec filtres et tri
- **Modification** : Édition inline ou via formulaire
- **Suppression** : Avec confirmation
- **Changement de statut** : Via dropdown ou drag-and-drop

### Vues multiples
1. **Vue Cartes** : Grille responsive de cartes
2. **Vue Liste** : Liste compacte verticale
3. **Vue Kanban** : Colonnes avec drag-and-drop

### Filtres et recherche
- Filtre par statut (À faire, En cours, Terminé, Annulé)
- Filtre par priorité (Élevée, Moyenne, Faible)
- Filtre par catégorie (Personnel, Travail, Autre)
- Recherche par titre ou description
- Tri par date de création, date d'échéance, titre

### Rappels et alertes
- Bannière pour les tâches en retard
- Bannière pour les échéances à venir (3 jours)
- Indicateurs visuels sur les cartes/listes

### Thème sombre/clair
- Toggle dans l'en-tête
- Persistance de la préférence
- Support complet dans tous les composants

## Styles et design

### Tailwind CSS v4
- Configuration via `@import "tailwindcss"` dans `index.css`
- Variante dark personnalisée : `@custom-variant dark`
- Classes utilitaires pour tous les styles

### Design System
- **Couleurs principales** : Indigo (600-700) pour les actions principales
- **Couleurs de statut** :
  - À faire : Gris
  - En cours : Bleu
  - Terminé : Vert
  - Annulé : Rouge
- **Couleurs de priorité** :
  - Élevée : Rouge
  - Moyenne : Jaune
  - Faible : Vert
- **Couleurs de catégorie** :
  - Personnel : Violet
  - Travail : Indigo
  - Autre : Gris

### Responsive Design
- Breakpoints Tailwind : `sm`, `md`, `lg`
- Grille adaptative pour les cartes
- Navigation mobile-friendly

## Gestion d'état

### État local (useState)
- État d'authentification
- Liste des tâches
- Filtres actifs
- Mode de vue (cartes/liste/kanban)
- État du formulaire

### Persistance
- Token et données utilisateur dans `localStorage`
- Préférence de thème dans `localStorage`

### Communication avec le backend
- Toutes les requêtes via Axios
- Gestion automatique des erreurs 401
- Messages d'erreur utilisateur-friendly

## Variables d'environnement

Créer un fichier `.env` dans le dossier `frontend` :

```env
VITE_API_URL=http://localhost:8000/api
```

## Scripts disponibles

- `npm run dev` : Démarre le serveur de développement
- `npm run build` : Construit l'application pour la production
- `npm run preview` : Prévisualise le build de production
- `npm run lint` : Exécute ESLint pour vérifier le code

## Dépendances principales

### Production
- `react` & `react-dom` : Framework UI
- `axios` : Client HTTP
- `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` : Drag-and-drop
- `tailwindcss` & `@tailwindcss/vite` : Framework CSS

### Développement
- `vite` : Build tool
- `@vitejs/plugin-react` : Plugin React pour Vite
- `eslint` : Linter JavaScript

## Notes de développement

### Ajout d'un nouveau composant
1. Créer le fichier dans `src/components/`
2. Importer les utilitaires nécessaires (`dateUtils`, `translations`)
3. Utiliser les classes Tailwind pour le styling
4. Ajouter le support du mode sombre avec les classes `dark:`

### Ajout d'une nouvelle route API
1. Ajouter la méthode dans `services/api.js`
2. Utiliser les intercepteurs existants pour l'authentification
3. Gérer les erreurs appropriées

### Personnalisation du thème
- Modifier `ThemeContext.jsx` pour changer la logique
- Ajouter des classes dark dans les composants
- Les couleurs peuvent être ajustées dans Tailwind

## Support navigateurs

L'application est compatible avec les navigateurs modernes :
- Chrome (dernière version)
- Firefox (dernière version)
- Safari (dernière version)
- Edge (dernière version)

## Performance

- Code splitting automatique avec Vite
- Lazy loading des composants si nécessaire
- Optimisation des images et assets
- Minification en production
