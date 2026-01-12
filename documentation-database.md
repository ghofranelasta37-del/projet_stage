# Documentation Base de Données et Schéma

## Vue d'ensemble

La base de données de l'application Gestionnaire de Tâches utilise MySQL avec le moteur InnoDB. Le schéma est géré via les migrations Laravel et suit les conventions Eloquent.

## Structure de la base de données

### Schéma relationnel

```
users
├── id (PK)
├── name
├── email (UNIQUE)
├── password
├── email_verified_at
├── remember_token
├── created_at
└── updated_at

tasks
├── id (PK)
├── user_id (FK → users.id)
├── title
├── description
├── status (ENUM)
├── priority (ENUM)
├── category (ENUM)
├── due_date
├── created_at
└── updated_at

personal_access_tokens
├── id (PK)
├── tokenable_type
├── tokenable_id
├── name
├── token (UNIQUE)
├── abilities
├── last_used_at
├── expires_at
└── created_at
```

## Tables détaillées

### Table `users`

Table principale pour les utilisateurs de l'application.

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| id | BIGINT UNSIGNED | PRIMARY KEY, AUTO_INCREMENT | Identifiant unique |
| name | VARCHAR(255) | NOT NULL | Nom complet de l'utilisateur |
| email | VARCHAR(255) | NOT NULL, UNIQUE | Adresse email (unique) |
| email_verified_at | TIMESTAMP | NULLABLE | Date de vérification email |
| password | VARCHAR(255) | NOT NULL | Mot de passe hashé (bcrypt) |
| remember_token | VARCHAR(100) | NULLABLE | Token "Se souvenir de moi" |
| created_at | TIMESTAMP | NULLABLE | Date de création |
| updated_at | TIMESTAMP | NULLABLE | Date de mise à jour |

**Index :**
- PRIMARY KEY sur `id`
- UNIQUE sur `email`

**Relations :**
- `hasMany` → `tasks` (une tâche appartient à un utilisateur)

### Table `tasks`

Table principale pour les tâches des utilisateurs.

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| id | BIGINT UNSIGNED | PRIMARY KEY, AUTO_INCREMENT | Identifiant unique |
| user_id | BIGINT UNSIGNED | NOT NULL, FOREIGN KEY | Référence à users.id |
| title | VARCHAR(255) | NOT NULL | Titre de la tâche |
| description | TEXT | NULLABLE | Description détaillée |
| status | ENUM | NOT NULL, DEFAULT 'to_do' | Statut de la tâche |
| priority | ENUM | NOT NULL, DEFAULT 'medium' | Priorité de la tâche |
| category | ENUM | NOT NULL, DEFAULT 'personal' | Catégorie de la tâche |
| due_date | DATE | NULLABLE | Date d'échéance |
| created_at | TIMESTAMP | NULLABLE | Date de création |
| updated_at | TIMESTAMP | NULLABLE | Date de mise à jour |

**Valeurs ENUM :**

**status :**
- `to_do` : À faire
- `in_progress` : En cours
- `completed` : Terminé
- `canceled` : Annulé

**priority :**
- `high` : Élevée
- `medium` : Moyenne
- `low` : Faible

**category :**
- `personal` : Personnel
- `work` : Travail
- `other` : Autre

**Index :**
- PRIMARY KEY sur `id`
- FOREIGN KEY sur `user_id` → `users.id` (ON DELETE CASCADE)
- Index recommandé sur `user_id` pour les performances
- Index recommandé sur `status` pour les filtres

**Relations :**
- `belongsTo` → `users` (une tâche appartient à un utilisateur)

**Contraintes :**
- `user_id` : Suppression en cascade (si un utilisateur est supprimé, ses tâches le sont aussi)

### Table `personal_access_tokens`

Table gérée par Laravel Sanctum pour l'authentification par token.

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| id | BIGINT UNSIGNED | PRIMARY KEY, AUTO_INCREMENT | Identifiant unique |
| tokenable_type | VARCHAR(255) | NOT NULL | Type de modèle (App\Models\User) |
| tokenable_id | BIGINT UNSIGNED | NOT NULL | ID du modèle |
| name | VARCHAR(255) | NOT NULL | Nom du token |
| token | VARCHAR(64) | NOT NULL, UNIQUE | Token hashé |
| abilities | TEXT | NULLABLE | Permissions du token |
| last_used_at | TIMESTAMP | NULLABLE | Dernière utilisation |
| expires_at | TIMESTAMP | NULLABLE | Date d'expiration |
| created_at | TIMESTAMP | NULLABLE | Date de création |

**Index :**
- PRIMARY KEY sur `id`
- UNIQUE sur `token`
- Index composite sur `tokenable_type` et `tokenable_id`

**Note :** Cette table est gérée automatiquement par Laravel Sanctum.

## Migrations

### 0001_01_01_000000_create_users_table

Crée la table `users` et les tables associées (`password_reset_tokens`, `sessions`).

**Fichier :** `database/migrations/0001_01_01_000000_create_users_table.php`

### 2026_01_12_161621_create_tasks_table

Crée la table `tasks` initiale avec les colonnes de base.

**Colonnes initiales :**
- id
- title
- description
- completed (boolean)
- timestamps

**Fichier :** `database/migrations/2026_01_12_161621_create_tasks_table.php`

### 2026_01_12_171722_update_tasks_table_add_new_fields

Migration importante qui :
1. Ajoute `user_id` avec contrainte de clé étrangère
2. Ajoute `status` (ENUM) et migre les données de `completed`
3. Ajoute `priority` (ENUM)
4. Ajoute `category` (ENUM)
5. Ajoute `due_date` (DATE)
6. Supprime la colonne `completed`

**Migration des données :**
- `completed = true` → `status = 'completed'`
- `completed = false` → `status = 'to_do'`

**Fichier :** `database/migrations/2026_01_12_171722_update_tasks_table_add_new_fields.php`

### 2026_01_12_170757_create_personal_access_tokens_table

Crée la table pour Laravel Sanctum.

**Fichier :** `database/migrations/2026_01_12_170757_create_personal_access_tokens_table.php`

## Relations

### Relation User → Tasks

**Type :** One-to-Many (Un utilisateur a plusieurs tâches)

**Dans User.php :**
```php
public function tasks()
{
    return $this->hasMany(Task::class);
}
```

**Dans Task.php :**
```php
public function user()
{
    return $this->belongsTo(User::class);
}
```

**Comportement :**
- Suppression en cascade : Si un utilisateur est supprimé, toutes ses tâches sont supprimées automatiquement
- Isolation : Chaque utilisateur ne voit que ses propres tâches

## Intégrité référentielle

### Contraintes de clés étrangères

**tasks.user_id → users.id**
- Type : FOREIGN KEY
- Action ON DELETE : CASCADE
- Action ON UPDATE : RESTRICT (par défaut)

**Effet :**
- Si un utilisateur est supprimé, toutes ses tâches sont automatiquement supprimées
- Empêche la suppression d'un utilisateur si des références existent (avec CASCADE, ce cas ne se produit pas)

## Index recommandés

Pour optimiser les performances, les index suivants sont recommandés :

### Table `tasks`

```sql
-- Index sur user_id (déjà créé par la clé étrangère)
-- Index sur status pour les filtres fréquents
CREATE INDEX idx_tasks_status ON tasks(status);

-- Index sur priority pour les filtres
CREATE INDEX idx_tasks_priority ON tasks(priority);

-- Index sur category pour les filtres
CREATE INDEX idx_tasks_category ON tasks(category);

-- Index composite sur user_id et status pour les requêtes combinées
CREATE INDEX idx_tasks_user_status ON tasks(user_id, status);

-- Index sur due_date pour les requêtes de dates
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
```

### Table `users`

```sql
-- Index sur email (déjà créé par UNIQUE)
-- Index supplémentaire si nécessaire pour les recherches
```

## Requêtes SQL utiles

### Statistiques par utilisateur

```sql
SELECT 
    u.id,
    u.name,
    u.email,
    COUNT(t.id) as total_tasks,
    SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_tasks,
    SUM(CASE WHEN t.status = 'to_do' THEN 1 ELSE 0 END) as todo_tasks,
    SUM(CASE WHEN t.status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_tasks
FROM users u
LEFT JOIN tasks t ON u.id = t.user_id
GROUP BY u.id, u.name, u.email;
```

### Tâches en retard

```sql
SELECT 
    t.id,
    t.title,
    t.due_date,
    DATEDIFF(NOW(), t.due_date) as days_overdue,
    u.name as user_name
FROM tasks t
INNER JOIN users u ON t.user_id = u.id
WHERE t.due_date < CURDATE()
  AND t.status != 'completed'
ORDER BY t.due_date ASC;
```

### Tâches à échéance proche (3 jours)

```sql
SELECT 
    t.id,
    t.title,
    t.due_date,
    DATEDIFF(t.due_date, NOW()) as days_until_due,
    u.name as user_name
FROM tasks t
INNER JOIN users u ON t.user_id = u.id
WHERE t.due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 3 DAY)
  AND t.status != 'completed'
ORDER BY t.due_date ASC;
```

### Distribution des priorités

```sql
SELECT 
    priority,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM tasks), 2) as percentage
FROM tasks
GROUP BY priority
ORDER BY 
    CASE priority
        WHEN 'high' THEN 1
        WHEN 'medium' THEN 2
        WHEN 'low' THEN 3
    END;
```

## Configuration MySQL

### Longueur des index

Pour éviter l'erreur "La clé est trop longue" avec utf8mb4 :

**Configuration dans AppServiceProvider.php :**
```php
Schema::defaultStringLength(191);
```

Cette configuration limite la longueur par défaut des colonnes VARCHAR à 191 caractères pour les index.

### Charset et Collation

**Recommandé :**
- Charset : `utf8mb4`
- Collation : `utf8mb4_unicode_ci`

**Configuration dans config/database.php :**
```php
'charset' => 'utf8mb4',
'collation' => 'utf8mb4_unicode_ci',
```

## Sauvegarde et restauration

### Sauvegarde

```bash
# Sauvegarde complète
mysqldump -u root -p task_manager > backup.sql

# Sauvegarde structure uniquement
mysqldump -u root -p --no-data task_manager > schema.sql

# Sauvegarde données uniquement
mysqldump -u root -p --no-create-info task_manager > data.sql
```

### Restauration

```bash
mysql -u root -p task_manager < backup.sql
```

## Maintenance

### Optimisation des tables

```sql
-- Analyser les tables
ANALYZE TABLE users, tasks, personal_access_tokens;

-- Optimiser les tables
OPTIMIZE TABLE users, tasks, personal_access_tokens;

-- Vérifier l'intégrité
CHECK TABLE users, tasks, personal_access_tokens;
```

### Nettoyage des tokens expirés

```sql
-- Supprimer les tokens expirés (à exécuter périodiquement)
DELETE FROM personal_access_tokens 
WHERE expires_at IS NOT NULL 
  AND expires_at < NOW();
```

### Nettoyage des sessions

Les sessions Laravel peuvent être nettoyées via Artisan :

```bash
php artisan session:gc
```

## Sécurité

### Bonnes pratiques

1. **Mots de passe** : Toujours hashés avec bcrypt (géré par Laravel)
2. **Tokens** : Stockés en hash (géré par Sanctum)
3. **Isolation** : Chaque utilisateur ne peut accéder qu'à ses propres données
4. **Validation** : Toutes les entrées sont validées avant insertion
5. **Préparation des requêtes** : Utilisation d'Eloquent (protection SQL injection)

### Permissions de base de données

**Utilisateur recommandé pour l'application :**
```sql
CREATE USER 'task_manager_app'@'localhost' IDENTIFIED BY 'strong_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON task_manager.* TO 'task_manager_app'@'localhost';
FLUSH PRIVILEGES;
```

**Ne pas utiliser** le compte `root` en production.

## Schéma visuel

```
┌─────────────┐
│    users    │
├─────────────┤
│ id (PK)     │◄─────┐
│ name        │      │
│ email (UQ)  │      │
│ password    │      │
│ ...         │      │
└─────────────┘      │
                      │
                      │ FOREIGN KEY
                      │ (ON DELETE CASCADE)
                      │
┌─────────────┐      │
│    tasks    │      │
├─────────────┤      │
│ id (PK)     │      │
│ user_id (FK)├──────┘
│ title       │
│ description │
│ status      │
│ priority    │
│ category    │
│ due_date    │
│ ...         │
└─────────────┘

┌──────────────────────────┐
│ personal_access_tokens    │
├──────────────────────────┤
│ id (PK)                   │
│ tokenable_type            │
│ tokenable_id              │
│ token (UQ)                │
│ ...                       │
└──────────────────────────┘
```

## Notes importantes

1. **Isolation des données** : Toutes les requêtes de tâches doivent filtrer par `user_id`
2. **Suppression en cascade** : La suppression d'un utilisateur supprime automatiquement ses tâches
3. **Index** : Les index sur `user_id`, `status`, `priority`, `category` améliorent les performances
4. **Dates** : Utiliser le type DATE pour `due_date` (pas DATETIME)
5. **ENUM** : Les valeurs ENUM sont fixes et doivent correspondre exactement aux valeurs dans le code

## Évolutions futures possibles

- Ajout de tags/catégories personnalisées
- Ajout de sous-tâches
- Ajout de commentaires sur les tâches
- Ajout de pièces jointes
- Ajout de collaborateurs sur les tâches
- Historique des modifications
- Table de catégories séparée (au lieu d'ENUM)
