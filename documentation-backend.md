# Documentation Backend

## Vue d'ensemble

Le backend de l'application Gestionnaire de Tâches est une API REST construite avec Laravel 12, utilisant Laravel Sanctum pour l'authentification par token. L'API fournit des endpoints sécurisés pour la gestion des utilisateurs et des tâches.

## Technologies utilisées

- **Laravel** 12.0 - Framework PHP
- **Laravel Sanctum** 4.0 - Authentification par token API
- **PHP** 8.2+ - Langage de programmation
- **MySQL** - Base de données relationnelle

## Structure du projet

```
backend/
├── app/
│   ├── Http/
│   │   └── Controllers/
│   │       ├── AuthController.php    # Contrôleur d'authentification
│   │       └── TaskController.php    # Contrôleur des tâches
│   ├── Models/
│   │   ├── User.php                 # Modèle Utilisateur
│   │   └── Task.php                 # Modèle Tâche
│   └── Providers/
│       └── AppServiceProvider.php   # Configuration globale
├── config/
│   ├── cors.php                     # Configuration CORS
│   ├── sanctum.php                  # Configuration Sanctum
│   └── database.php                  # Configuration base de données
├── database/
│   └── migrations/                  # Migrations de base de données
├── routes/
│   └── api.php                      # Routes API
└── composer.json                    # Dépendances PHP
```

## Installation et configuration

### Prérequis

- PHP 8.2 ou supérieur
- Composer
- MySQL 5.7+ ou MariaDB 10.3+
- Extensions PHP requises : OpenSSL, PDO, Mbstring, Tokenizer, XML, Ctype, JSON

### Installation

```bash
cd backend
composer install
```

### Configuration

1. Copier le fichier `.env.example` vers `.env` :
```bash
cp .env.example .env
```

2. Générer la clé d'application :
```bash
php artisan key:generate
```

3. Configurer la base de données dans `.env` :
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=task_manager
DB_USERNAME=root
DB_PASSWORD=
```

4. Exécuter les migrations :
```bash
php artisan migrate
```

### Démarrage du serveur

```bash
php artisan serve
```

Le serveur sera accessible sur `http://localhost:8000`

## Architecture API

### Authentification

L'API utilise Laravel Sanctum pour l'authentification par token. Les tokens sont stockés dans la table `personal_access_tokens`.

#### Flux d'authentification

1. **Inscription** : `POST /api/auth/register`
   - Crée un nouvel utilisateur
   - Retourne un token d'authentification

2. **Connexion** : `POST /api/auth/login`
   - Vérifie les identifiants
   - Retourne un token d'authentification

3. **Requêtes authentifiées** : Toutes les requêtes nécessitent le header :
   ```
   Authorization: Bearer {token}
   ```

4. **Déconnexion** : `POST /api/auth/logout`
   - Révoque le token actuel

### Routes API

#### Routes publiques (sans authentification)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/register` | Inscription d'un nouvel utilisateur |
| POST | `/api/auth/login` | Connexion d'un utilisateur |

#### Routes protégées (authentification requise)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/logout` | Déconnexion |
| GET | `/api/auth/me` | Obtenir l'utilisateur connecté |
| GET | `/api/tasks` | Liste des tâches (avec filtres) |
| POST | `/api/tasks` | Créer une nouvelle tâche |
| GET | `/api/tasks/{id}` | Obtenir une tâche spécifique |
| PUT | `/api/tasks/{id}` | Mettre à jour une tâche |
| DELETE | `/api/tasks/{id}` | Supprimer une tâche |

## Contrôleurs

### AuthController

Gère l'authentification des utilisateurs.

#### Méthodes

**register(Request $request)**
- Valide : nom, email (unique), mot de passe (min 6 caractères, confirmé)
- Crée un nouvel utilisateur avec mot de passe hashé
- Génère un token Sanctum
- Retourne : utilisateur et token (201)

**login(Request $request)**
- Valide : email, mot de passe
- Vérifie les identifiants
- Génère un token Sanctum
- Retourne : utilisateur et token (200)
- Erreur : 422 si identifiants invalides

**logout(Request $request)**
- Révoque le token de l'utilisateur actuel
- Retourne : message de succès (200)

**me(Request $request)**
- Retourne les informations de l'utilisateur connecté
- Retourne : objet utilisateur (200)

### TaskController

Gère les opérations CRUD sur les tâches avec isolation par utilisateur.

#### Méthodes

**index(Request $request)**
- Retourne toutes les tâches de l'utilisateur connecté
- **Filtres disponibles** :
  - `status` : to_do, in_progress, completed, canceled
  - `priority` : high, medium, low
  - `category` : personal, work, other
  - `search` : recherche dans titre et description
- **Tri** :
  - `sort_by` : created_at, due_date, title (défaut: created_at)
  - `sort_order` : asc, desc (défaut: desc)
- Retourne : collection de tâches (200)

**store(Request $request)**
- Valide les données de la tâche
- Crée une nouvelle tâche liée à l'utilisateur connecté
- Valeurs par défaut : status=to_do, priority=medium, category=personal
- Retourne : tâche créée (201)

**show(Request $request, Task $task)**
- Vérifie que la tâche appartient à l'utilisateur
- Retourne : tâche (200)
- Erreur : 403 si non autorisé

**update(Request $request, Task $task)**
- Vérifie que la tâche appartient à l'utilisateur
- Valide et met à jour les champs fournis
- Retourne : tâche mise à jour (200)
- Erreur : 403 si non autorisé

**destroy(Request $request, Task $task)**
- Vérifie que la tâche appartient à l'utilisateur
- Supprime la tâche
- Retourne : 204 (No Content)
- Erreur : 403 si non autorisé

## Modèles

### User

Modèle Eloquent pour les utilisateurs.

**Relations :**
- `tasks()` : HasMany - Toutes les tâches de l'utilisateur

**Traits :**
- `HasApiTokens` : Pour l'authentification Sanctum
- `HasFactory` : Pour les factories de test
- `Notifiable` : Pour les notifications

**Champs fillable :**
- name
- email
- password

**Champs cachés :**
- password
- remember_token

### Task

Modèle Eloquent pour les tâches.

**Relations :**
- `user()` : BelongsTo - L'utilisateur propriétaire

**Champs fillable :**
- title
- description
- status
- priority
- category
- due_date
- user_id

**Casts :**
- due_date : date

**Valeurs enum :**
- status : to_do, in_progress, completed, canceled
- priority : high, medium, low
- category : personal, work, other

## Sécurité

### Authentification
- Tokens Sanctum avec expiration configurable
- Middleware `auth:sanctum` sur toutes les routes protégées
- Vérification de propriété pour toutes les opérations sur les tâches

### Validation
- Validation Laravel sur tous les endpoints
- Messages d'erreur structurés
- Protection contre l'injection SQL (Eloquent ORM)

### CORS
Configuration dans `config/cors.php` :
- Origines autorisées : `http://localhost:3000`
- Headers autorisés : Content-Type, Authorization, Accept
- Méthodes autorisées : GET, POST, PUT, DELETE, OPTIONS

### Isolation des données
- Toutes les requêtes de tâches sont filtrées par `user_id`
- Vérification explicite de propriété dans show/update/destroy
- Suppression en cascade configurée dans la migration

## Configuration

### Sanctum

Configuration dans `config/sanctum.php` :
- Expiration des tokens : configurable
- Préfixe des tokens : `auth-token`

### Base de données

Configuration dans `config/database.php` :
- Longueur par défaut des chaînes : 191 caractères (pour MySQL utf8mb4)
- Configuré dans `AppServiceProvider::boot()`

### CORS

Configuration dans `config/cors.php` :
- Permet les requêtes depuis `http://localhost:3000`
- Support des credentials si nécessaire

## Migrations

### create_users_table
Crée la table `users` avec :
- id, name, email (unique), password
- email_verified_at, remember_token
- timestamps

### create_tasks_table
Crée la table `tasks` initiale avec :
- id, title, description, completed
- timestamps

### update_tasks_table_add_new_fields
Ajoute les nouveaux champs :
- user_id (foreign key, cascade)
- status (enum)
- priority (enum)
- category (enum)
- due_date (date, nullable)
- Supprime la colonne `completed`

### create_personal_access_tokens_table
Crée la table pour Sanctum avec les tokens d'authentification.

## Gestion des erreurs

### Codes de statut HTTP

- **200** : Succès
- **201** : Créé avec succès
- **204** : Succès sans contenu (suppression)
- **401** : Non authentifié
- **403** : Non autorisé (tâche n'appartient pas à l'utilisateur)
- **422** : Erreur de validation
- **500** : Erreur serveur

### Format des erreurs

**Erreur de validation :**
```json
{
  "message": "The given data was invalid.",
  "errors": {
    "email": ["The email has already been taken."]
  }
}
```

**Erreur d'authentification :**
```json
{
  "message": "Unauthenticated."
}
```

**Erreur d'autorisation :**
```json
{
  "message": "Unauthorized"
}
```

## Tests

### Exécution des tests

```bash
php artisan test
```

### Structure des tests

- `tests/Feature/` : Tests d'intégration
- `tests/Unit/` : Tests unitaires

## Commandes Artisan utiles

```bash
# Générer une clé d'application
php artisan key:generate

# Exécuter les migrations
php artisan migrate

# Annuler la dernière migration
php artisan migrate:rollback

# Créer une nouvelle migration
php artisan make:migration create_table_name

# Créer un nouveau contrôleur
php artisan make:controller ControllerName

# Créer un nouveau modèle
php artisan make:model ModelName

# Nettoyer le cache
php artisan config:clear
php artisan cache:clear
php artisan route:clear
```

## Variables d'environnement

Fichier `.env` :

```env
APP_NAME="Gestionnaire de Tâches"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=task_manager
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=localhost:3000
SESSION_DRIVER=database
SESSION_LIFETIME=120
```

## Dépendances principales

### Production
- `laravel/framework` : Framework Laravel
- `laravel/sanctum` : Authentification API

### Développement
- `laravel/pint` : Code style fixer
- `phpunit/phpunit` : Framework de tests
- `laravel/tinker` : REPL interactif

## Notes de développement

### Ajout d'un nouvel endpoint

1. Créer ou modifier le contrôleur dans `app/Http/Controllers/`
2. Ajouter la route dans `routes/api.php`
3. Appliquer le middleware `auth:sanctum` si nécessaire
4. Valider les données d'entrée
5. Retourner une réponse JSON appropriée

### Ajout d'une nouvelle validation

Utiliser les règles de validation Laravel :
```php
$validated = $request->validate([
    'field' => 'required|string|max:255',
]);
```

### Gestion des relations

Les relations Eloquent sont définies dans les modèles :
```php
// Dans User.php
public function tasks() {
    return $this->hasMany(Task::class);
}

// Dans Task.php
public function user() {
    return $this->belongsTo(User::class);
}
```

## Performance

- Utilisation d'Eloquent ORM pour les requêtes optimisées
- Index sur les colonnes fréquemment utilisées (user_id, status)
- Eager loading disponible pour les relations
- Cache Laravel disponible pour les données statiques

## Sécurité recommandée

1. **En production** :
   - Définir `APP_DEBUG=false`
   - Utiliser HTTPS
   - Configurer correctement CORS
   - Limiter le taux de requêtes (rate limiting)
   - Utiliser des mots de passe forts

2. **Sanitisation** :
   - Toutes les entrées sont validées
   - Protection XSS via Blade (si utilisé)
   - Protection CSRF pour les routes web

3. **Base de données** :
   - Utiliser des requêtes préparées (Eloquent)
   - Pas d'injection SQL possible
   - Isolation des données par utilisateur
