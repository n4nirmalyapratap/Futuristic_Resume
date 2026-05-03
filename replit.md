# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains a 3D resume website for Nirmalya Pratap Dagar, built with React Three Fiber.

## Artifacts

- **resume-3d** (`/`): 3D resume website — React + Vite + Three.js (@react-three/fiber, @react-three/drei). Single-page, no backend.
- **api-server** (`/api`): Express 5 backend (unused by resume-3d)

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **3D**: Three.js, @react-three/fiber, @react-three/drei
- **Styling**: Tailwind CSS v4, Inter font, glassmorphism
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Resume Content (Nirmalya Pratap Dagar)
- Email: nirmalyapratap.np17@gmail.com
- LinkedIn: linkedin.com/in/nirmalya-pratap
- GitHub: github.com/n4nirmalya
- Original site: https://n4nirmalya.github.io/personal_resume/

## 3D Resume Sections
1. Hero — Starfield + wireframe geometries with mouse parallax
2. About — Animated stat counters (6+yrs, 25% cost reduction, 40% efficiency)
3. Skills — 3D constellation of skill nodes
4. Experience — Alternating slide-in timeline (2018 → Present)
5. Projects — Glassmorphism 3D-tilt cards (Altium, Part Analytics, Argos, BlueStudios)
6. Contact — Particle sphere background + social links

## WebGL Note
Three.js canvases are conditionally rendered only when WebGL is detected. In the Replit sandbox preview, WebGL may not be available — the site degrades gracefully. All 3D effects work perfectly in real browsers.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
