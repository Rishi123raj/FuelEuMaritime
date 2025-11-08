# Fuel EU Maritime — Compliance Module (Prototype)

## Overview
Prototype implementing Fuel EU Maritime compliance module with:
- Backend: Express + TypeScript + PostgreSQL (pg)
- Frontend: Vite + React + TypeScript + Tailwind
- Hexagonal architecture (core / adapters)
- Tabs: Routes, Compare, Banking, Pooling

## Quickstart
1. Start Postgres and create DB `fuel_eu`.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. Run migrations + seed:
