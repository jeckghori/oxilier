# Store Ratings Platform

A full-stack web application for submitting and managing store ratings with role-based access control.

## Tech Stack

- **Backend:** Express.js + TypeScript + Prisma ORM
- **Database:** PostgreSQL
- **Frontend:** React + TypeScript + Vite
- **Auth:** JWT (Bearer token)

## Features

### System Administrator
- Dashboard with total users, stores, and ratings
- Add users (Admin, Normal User, Store Owner)
- Add stores and assign store owners
- View/filter/sort users and stores
- View user details (including store owner ratings)

### Normal User
- Self-registration and login
- Browse and search stores by name/address
- Submit and modify store ratings (1–5)
- Change password

### Store Owner
- Login and change password
- Dashboard showing average store rating
- List of users who rated their store

## Prerequisites

- Node.js 18+
- PostgreSQL 14+

## Setup

### 1. Database

Create a PostgreSQL database:

```sql
CREATE DATABASE store_ratings;
```

Or start PostgreSQL with Docker:

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET

npm install
npm run db:push
npm run db:seed
npm run dev
```

The API runs at `http://localhost:3001`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## Seed Accounts

| Role         | Email                    | Password    |
|--------------|--------------------------|-------------|
| Admin        | admin@storeratings.com   | Admin@123   |
| Normal User  | user@storeratings.com    | User@12345  |
| Store Owner  | owner@storeratings.com   | Owner@123   |

## Validation Rules

- **Name:** 20–60 characters
- **Address:** max 400 characters
- **Password:** 8–16 characters, at least one uppercase letter and one special character
- **Email:** standard email format
- **Rating:** integer 1–5

## API Endpoints

| Method | Endpoint                              | Role        |
|--------|---------------------------------------|-------------|
| POST   | `/api/auth/register`                  | Public      |
| POST   | `/api/auth/login`                     | Public      |
| GET    | `/api/auth/me`                        | Auth        |
| PUT    | `/api/auth/password`                  | Auth        |
| GET    | `/api/admin/dashboard`                | Admin       |
| GET    | `/api/admin/users`                    | Admin       |
| POST   | `/api/admin/users`                    | Admin       |
| GET    | `/api/admin/users/:id`                | Admin       |
| GET    | `/api/admin/stores`                   | Admin       |
| POST   | `/api/admin/stores`                   | Admin       |
| GET    | `/api/admin/store-owners`             | Admin       |
| GET    | `/api/user/stores`                    | User        |
| POST   | `/api/user/stores/:id/ratings`        | User        |
| PUT    | `/api/user/stores/:id/ratings`        | User        |
| GET    | `/api/store-owner/dashboard`          | Store Owner |

List endpoints support query params: `name`, `email`, `address`, `role`, `sortBy`, `sortOrder`.

## Project Structure

```
oxi/
├── backend/
│   ├── prisma/          # Schema and seed
│   └── src/
│       ├── routes/      # API route handlers
│       ├── middleware/  # Auth and error handling
│       └── lib/         # Utilities
└── frontend/
    └── src/
        ├── pages/       # Role-specific pages
        ├── components/  # Shared UI
        └── context/     # Auth state
```
