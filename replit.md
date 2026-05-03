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

## 3D Resume Sections (mission-control / command-center sci-fi reskin)
1. Hero — Starfield + wireframe geometries + HeroDossier (mission-briefing card)
2. About — MetricsDashboard: unified telemetry panel with 3 radial dials (Years, Cost-Reduction, Efficiency) + sparklines, in a 3-column grid (`repeat(3, minmax(0, 1fr))`, single-column under 480px)
3. Skills — SkillsConsole (left, gauge panels) + 3D SkillConstellation (right, orbital rings)
4. Experience — ExperienceTimeline (alternating slide-in, 2018 → Present)
5. Projects — MissionDossier: file-index sidebar + active dossier panel with procedural emblems, metric bars, and tech chips
6. Contact — TransmissionTerminal: HUD panel with live UTC clock, oscilloscope waveform, 3 channel cards (mail / linkedin / github)
- Persistent UI: TacticalNav (top command bar), AnimeGuide (bottom-right tour assistant), FloatingBackdrop (3D nebula behind all sections)

## Design Tokens
- Background: deep navy (#0a0f1e-ish) with starfield + nebula
- Palette: indigo `#6366f1`, teal `#2dd4bf`, violet `#a78bfa`, amber `#f59e0b`, emerald `#10b981`
- HUD: bracket corners, scanlines, dot-pulses, dashed dividers
- Type: Inter for body, JetBrains Mono for labels/IDs/timestamps

## WebGL Note
Three.js canvases are conditionally rendered only when WebGL is detected. In the Replit sandbox preview, WebGL may not be available — the site degrades gracefully. All 3D effects work perfectly in real browsers.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
