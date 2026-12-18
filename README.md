# EduTrain

EduTrain se compose d'une API FastAPI et d'un frontend React/Vite. Les exemples ci-dessous utilisent PowerShell et supposent que le dépôt contient `backend/` et `frontend/`.

## Prérequis

- Python 3.11 ou plus récent
- Node.js 20.19+ (ou 22.12+) et pnpm
- Une base PostgreSQL configurée pour le backend

## Configuration du backend

À la racine du dépôt, créez un environnement virtuel et installez les dépendances :

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Configurez `backend/.env` localement avec `DATABASE_URL` et `SECRET_KEY`. Ne partagez pas ce fichier et ne le commitez pas. L'URL du frontend peut être définie avec `FRONTEND_BASE_URL` ; sa valeur locale par défaut est `http://localhost:5173`.

Pour activer la récupération du mot de passe administrateur, configurez aussi les paramètres SMTP dans `backend/.env` : `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` et `SMTP_USE_TLS`. Le mot de passe SMTP est un secret : ne le publiez pas. `PASSWORD_RESET_TOKEN_TTL_MINUTES` règle la durée de validité (30 minutes par défaut). Sans configuration SMTP valide, l’API indique clairement que la récupération par e-mail est indisponible.

Après migration, l’équipe peut saisir le type et le numéro de pièce d’identité dans la gestion des apprenants. Une inscription ne peut pas être approuvée tant que ces deux valeurs ne sont pas renseignées. La page « Identité du centre » permet de définir les informations imprimées sur les certificats et de téléverser le logo.

Appliquez les migrations configurées par `alembic.ini` :

```powershell
python -m alembic current
python -m alembic upgrade head
```

Pour une base existante, vérifiez d'abord sa révision et sauvegardez-la avant d'appliquer une migration.

## Créer un administrateur

Depuis `backend/`, lancez :

```powershell
python create_admin.py
```

Le script demande le nom, l'adresse e-mail et un mot de passe d'au moins 12 caractères. Le mot de passe est saisi sans être affiché et n'est jamais prédéfini dans le code.

## Ajouter des données de démonstration

Depuis `backend/`, lancez :

```powershell
python seed_demo_data.py
```

Le seed synchronise les données de démonstration aux formats `DEMO-C01` et `DEMO-2026-001` : il ajoute les entrées manquantes et actualise celles déjà présentes, sans supprimer les données hors démo. Il ajoute aussi un certificat de test pour chaque inscription de démo approuvée, avec un numéro `EDT-AAAA-NNNN` vérifiable depuis le portail. Les données sont fictives et utilisent le domaine `example.com`. Il écrit dans la base définie par `DATABASE_URL` : vérifiez la configuration avant de l'exécuter.

## Lancer l'application

Ouvrez deux terminaux depuis la racine du dépôt.

**Terminal 1 — backend :**

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m alembic upgrade head
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

L'API est disponible à `http://127.0.0.1:8000` et sa documentation à `http://127.0.0.1:8000/docs`.

**Terminal 2 — frontend :**

```powershell
cd frontend
pnpm install --frozen-lockfile
pnpm dev -- --host 127.0.0.1
```

Ouvrez `http://localhost:5173`. Par défaut, le frontend appelle `http://localhost:8000/api/v1`. Pour utiliser une autre URL d'API, créez `frontend/.env.local` et définissez `VITE_API_URL=http://localhost:8000/api/v1`.

## Métadonnées SEO

Les pages publiques définissent un titre et une description adaptés. Les pages d’administration, de connexion et de réinitialisation ne sont pas indexables; la page de vérification des certificats est également exclue des résultats de recherche.

Avant le déploiement, définissez `VITE_SITE_URL` dans l’environnement de build avec l’URL publique canonique du site, par exemple `https://www.votre-domaine.fr`. Cette valeur sert à produire les URL canoniques et Open Graph. Ne mettez pas une URL locale ou un domaine fictif en production.

## Vérifications frontend

Depuis `frontend/` :

```powershell
pnpm run lint
pnpm run build
```
