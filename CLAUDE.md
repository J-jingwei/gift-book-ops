# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

酒席礼尚往来记录工具 — 个人/家庭用的礼金往来 Web 应用，支持 Web 端和移动端，前后端分离架构。

## Tech Stack

- **Frontend**: React 18 + Vite + TailwindCSS v4 + React Query + Zustand + React Router v6
- **Backend**: Node.js + Express + Prisma ORM + PostgreSQL
- **Auth**: JWT (bcrypt + jsonwebtoken)

## Development Commands

```bash
# Backend
cd backend
cp .env.example .env          # Configure DATABASE_URL and JWT_SECRET
npx prisma migrate dev         # Run database migrations
npx prisma generate            # Generate Prisma client
npm run dev                    # Start dev server (nodemon, port 3001)

# Frontend
cd frontend
npm run dev                    # Start Vite dev server (port 5173, proxies /api to 3001)
npm run build                  # Production build
```

## Architecture

```
gift-book-ops/
├── backend/
│   ├── src/
│   │   ├── server.js          # Express entry point
│   │   ├── lib/prisma.js      # Prisma client singleton
│   │   ├── middleware/        # auth (JWT), errorHandler, validate
│   │   ├── routes/            # auth, contacts, events, transactions, dashboard
│   │   └── controllers/       # Business logic per route module
│   └── prisma/schema.prisma   # Data model: User, Contact, Event, Transaction
├── frontend/
│   ├── src/
│   │   ├── api/               # axios client + per-module request functions
│   │   ├── store/             # Zustand stores (auth, theme)
│   │   ├── pages/             # Route pages (Dashboard, Contacts, Events, etc.)
│   │   └── components/        # Shared UI components
│   └── vite.config.js         # Vite config with /api proxy to backend
└── docs/superpowers/specs/    # Design specifications
```

## Data Model

Four core tables: **User** (family member accounts), **Contact** (people tracked), **Event** (banquet events), **Transaction** (gift records with INCOME/EXPENSE direction). Net balance per contact = SUM(INCOME) - SUM(EXPENSE).

## Docker Deployment

```bash
# 1. 配置环境变量
cp .env.example .env
# 编辑 .env 设置 DB_PASSWORD、JWT_SECRET、APP_PORT

# 2. 构建并启动
docker compose up -d --build

# 3. 查看日志
docker compose logs -f

# 4. 停止
docker compose down

# 5. 清除数据（包括数据库）
docker compose down -v
```

Three services: `db` (PostgreSQL 16), `backend` (Express + auto-migration on startup), `frontend` (Nginx, proxies /api to backend). Only frontend exposes port (default 80).

## Key Design Decisions

- `region` field on Contact is VARCHAR (free-form input), not ENUM
- `is_reciprocated` on Transaction is a manual user flag, does NOT affect net amount calculations
- Vite dev server proxies `/api/*` to Express backend at port 3001
- TailwindCSS v4 with `@custom-variant dark` for dark mode (class-based via `.dark` on `<html>`)
- All touch targets >= 44px, font >= 16px for mobile accessibility
