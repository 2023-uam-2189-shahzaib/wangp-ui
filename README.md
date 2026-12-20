# wangp-ui

A modern Next.js frontend dashboard built as a custom web UI for a local **WanGP** generative media backend.

> **Note:** This repository contains only the `wangp-ui` frontend. Install and run the upstream open-source **WanGP** backend separately.

## Features

- **Dashboard**: Overview and backend status monitoring (`OfflineBanner` when backend is unreachable).
- **Generate**: Prompt and generation controls.
- **Gallery**: Browse and view generated media via `/api/gallery` and `/api/media`.
- **Models & Plugins**: Manage available models and plugin views.
- **Queue & Settings**: Job queue view and configuration options.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **UI**: React 19, Framer Motion, Recharts, Lucide React

## API Proxy Routes

- `src/app/api/status/route.ts`
- `src/app/api/generate/route.ts`
- `src/app/api/gallery/route.ts`
- `src/app/api/media/route.ts`

## Setup & Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (copy `.env.example` to `.env.local` — never commit `.env.local`):
   ```env
   NEXT_PUBLIC_WANGP_URL=http://localhost:7860
   WANGP_ROOT=
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

## Available Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
