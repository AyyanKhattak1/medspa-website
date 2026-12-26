# Project Overview: Premium Medical Spa Website

## 1. Project Summary
A premier digital experience for a high-end medical spa, engineered with Next.js, TypeScript, Tailwind CSS, and planned 3D/shader visual elements. The platform balances clinical authority with luxury spa tranquility.

---

## 2. Technology Stack

| Layer | Technology | Details |
|---|---|---|
| **Framework** | Next.js 16 (Turbopack) | App Router architecture, Server Components by default |
| **Language** | TypeScript 5 | Strict typing enabled (`strict: true`) |
| **Styling** | Tailwind CSS v4 | PostCSS plugin integration via `@tailwindcss/postcss` |
| **UI Primitives** | React 19 | Minimal foundation, zero unnecessary bloat |
| **Motion & 3D (Planned)** | Three.js / R3F / Shaders / Motion | Directory structure prepared; libraries to be added as required |

---

## 3. Directory Structure

```text
.
├── .agents/
│   └── skills/           # Custom agent automation scripts and workflows
├── public/
│   ├── fonts/            # Local font files
│   ├── images/           # Static photos, icons, and brand graphics
│   ├── models/           # 3D models (.glb, .gltf)
│   └── textures/         # Materials, environment maps, and PBR textures
├── src/
│   ├── app/              # Next.js App Router (pages, layouts, globals)
│   ├── components/       # Atomic and shared reusable UI elements
│   ├── lib/              # Shared helper functions and utility libraries (e.g. cn)
│   ├── motion/           # Animation variants, transitions, and scroll choreography
│   ├── scenes/           # 3D Canvas viewports, lighting, and scene setups
│   ├── sections/         # High-level page sections (Hero, Services, About, etc.)
│   └── shaders/          # Custom GLSL / TSL vertex and fragment shaders
├── AGENTS.md             # AI agent guidelines, constraints, and operational rules
├── DESIGN.md             # Design system specifications and aesthetic direction
├── PROJECT.md            # Overall project documentation and roadmap
├── next.config.ts        # Next.js configuration
├── package.json          # Project dependencies and script commands
├── postcss.config.mjs    # PostCSS configuration with Tailwind CSS v4
└── tsconfig.json         # TypeScript compiler configuration
```

---

## 4. Phased Development Roadmap

- [x] **Phase 1: Workspace Setup & Preparation**
  - Next.js + TypeScript initialized.
  - Tailwind CSS configured cleanly.
  - Required folder hierarchy established.
  - Core governance and architecture docs created (`AGENTS.md`, `DESIGN.md`, `PROJECT.md`).
- [ ] **Phase 2: Creative Direction & Design System**
  - Establish color palette, typography pairing, and spacing tokens.
  - Integrate tokens into Tailwind CSS `@theme`.
- [ ] **Phase 3: 3D & Motion Foundation**
  - Install required 3D/motion runtime libraries on demand.
  - Establish canvas scene scaffolding and shader pipeline.
- [ ] **Phase 4: Component & Section Development**
  - Build atomic UI components.
  - Construct homepage sections.
- [ ] **Phase 5: Content, Optimization & Launch**
  - Medical spa copy, imagery, and treatments catalog.
  - Performance audit, responsive testing, and SEO configuration.

---

## 5. Development Scripts

```bash
# Start development server
npm run dev

# Run production build
npm run build

# Start production server
npm run start

# Lint codebase
npm run lint
```
