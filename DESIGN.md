# Visual Design System Specification: Premium Medical Spa

**Status:** Foundational Specification (Core Tokens Provisional)  
**Methodology:** `design-taste-frontend` (Anti-Slop Protocol)  
**Design Read:** Luxury medical aesthetics and clinical dermatology for discerning wellness clients, expressed through a high-fashion editorial campaign aesthetic, generous negative space, warm organic materiality, and serene, translucent WebGL depth.

---

## 0. Design Dial Calibration

In accordance with the `design-taste-frontend` framework:

| Dial | Setting | Rationale |
|---|---|---|
| **`DESIGN_VARIANCE`** | **`7 / 10`** | Asymmetrical editorial grids, deliberate tension between left-anchored typography and offset imagery, shifting section container widths. |
| **`MOTION_INTENSITY`** | **`7 / 10`** | Cinematic, continuous, slow-paced scroll pacing; ambient liquid/shader motion in the background; delicate viewport entrance choreographies. |
| **`VISUAL_DENSITY`** | **`3 / 10`** | Ultra-spacious, calm, and breathable; wide margins, intentional negative space, unhurried typography hierarchy; zero visual clutter. |

---

## 1. Core Design Principles

1. **Clinical Authority Meets Luxury Sanctuary**  
   The aesthetic must convey uncompromising scientific precision without feeling cold, sterile, or institutional. It should feel like an exclusive architectural retreat—closer to an Hermès or The Row campaign than a traditional dental or cosmetic clinic.

2. **Editorial Typographic Stature**  
   Typography is the lead art element. High-contrast pairings of an elegant, high-personality editorial serif with a neutral, razor-sharp grotesk sans-serif set an immediate tone of prestige.

3. **Restrained, Tactile Depth**  
   Visual depth is achieved through translucent layered surfaces, natural light diffusion, and subtle organic membranes—never through artificial dropshadows, garish borders, or smeared glassmorphism.

4. **Atmospheric, Controlled Motion**  
   Motion is slow, cinematic, and deliberate. Elements glide into view with natural physical weight and subtle deceleration. Zero bouncy spring dynamics, zero frantic micro-interactions.

---

## 2. Provisional Color Tokens

> **Note:** Exact hexadecimal/OKLCH values are provisional and will be codified into Tailwind's `@theme` block during Phase 2 token integration.

### A. Base Canvas & Backgrounds
- **Canvas Primary (Warm Ivory):** `#FBF9F5` / `oklch(0.98 0.01 80)`  
  *A rich, warm paper/linen undertone that avoids the clinical glare of pure `#FFFFFF`.*
- **Canvas Secondary (Soft Cream):** `#F4F0E8` / `oklch(0.95 0.015 78)`  
  *For alternating full-bleed section atmospheres or subtle surface elevation.*
- **Canvas Muted (Pale Alabaster):** `#EDE8DF` / `oklch(0.92 0.018 75)`  
  *For architectural framing, hairline partitions, and muted inset modules.*

### B. Typography & Ink
- **Ink Primary (Deep Charcoal / Near-Black):** `#141312` / `oklch(0.18 0.005 60)`  
  *Softer than harsh `#000000`; produces an editorial print finish on ivory.*
- **Ink Secondary (Muted Espresso / Taupe):** `#5A5650` / `oklch(0.45 0.01 65)`  
  *High legibility for body descriptions, clinical certifications, and subheaders.*
- **Ink Muted (Warm Stone):** `#8C867D` / `oklch(0.60 0.012 70)`  
  *For timestamps, metadata, captions, and micro-labels.*

### C. Atmospheric Undertones (Accents)
- **Rose Mineral (Provisional):** `#E7DDD7` / `oklch(0.89 0.015 35)`  
  *Subtle human skin / rose quartz undertone for gentle ambient gradients and shader glows.*
- **Warm Champagne (Provisional):** `#D8CDBF` / `oklch(0.83 0.022 75)`  
  *Refined architectural tone for treatment category highlights and interactive hovers.*
- **Banned Colors:** No neon cyan/emerald, no SaaS electric purple/blue, no saturated metallic yellow "fake gold" gradients.

---

## 3. Typography Architecture

Typography roles are strictly segregated between editorial authority and clinical clarity.

### A. Display / Heading Role (`--font-display`)
- **Archetype:** High-contrast, elegant editorial serif with sculpted serifs, delicate hairlines, and timeless character (e.g., editorial antiqua style).
- **Application:** Hero claims, section master headings, treatment names, philosophical pull-quotes.
- **Rhythm Rules:**
  - Large optical sizing with tightly controlled line lengths (max 2–4 lines per heading).
  - Tight letter-spacing (`tracking-[-0.02em]` to `tracking-[-0.03em]`).
  - Strict line-height containment (`leading-[1.05]` to `leading-[1.15]`).
  - No awkward single-word wrapping or orphan tags.

### B. UI / Body Role (`--font-sans`)
- **Archetype:** Refined, neutral modern grotesk or neo-grotesk sans-serif with neutral proportions and open counters.
- **Application:** Body copy, clinical treatment explanations, navigation, buttons, legal disclosures.
- **Rhythm Rules:**
  - Maximum body measure: 55–65 characters per line for effortless scanning.
  - Comfortable line height (`leading-[1.6]` to `leading-[1.75]`).
  - Neutral letter-spacing (`tracking-[-0.01em]` to `tracking-normal`).

### C. Meta / Clinical Label Role (`--font-mono` / Micro-Sans)
- **Archetype:** Clean, understated micro-sans or refined mono for treatment codes, durations, clinical metrics.
- **Application:** Treatment duration (e.g., `45 MIN`), category markers, coordinates.
- **Rhythm Rules:** Monospaced or uppercase tracking (`tracking-[0.12em]`, `text-[11px]`), used sparingly.

---

## 4. Spacing & Layout Philosophy

1. **Fluid Section Containers**  
   Break away from the single static max-width container pattern. Every section commands its own spatial presence:
   - *Hero:* Full-viewport or expansive container with asymmetric focal balance.
   - *Philosophy / About:* Compact, editorial reading column (max-w-2xl or max-w-3xl) offset to the left or right, framed by massive negative space.
   - *Treatments Showcase:* Wide-margin asymmetric grid or horizontal scroll cadence.
   - *Imagery Breakouts:* Edge-to-edge full-bleed architectural breaks.

2. **Deliberate Whitespace Scale**  
   Vertical spacing between sections must be generous (`py-28` to `py-44` on desktop) to allow the visual rhythm to decompress and breathe.

3. **Asymmetric Grid Balance**  
   Avoid symmetrical 50/50 splits where possible. Favor 60/40, 70/30, or offset 3-column rhythms where whitespace acts as an active layout entity.

4. **Desktop-First Art Direction, Fluid Mobile Adaptation**  
   Compose layouts with widescreen spatial balance in mind, gracefully transitioning to stacked, left-anchored editorial reading sequences on mobile viewports.

---

## 5. Motion Philosophy

1. **Cinematic Deceleration**  
   Motion curves mimic physical inertia without bounce. Default easing: `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out-expo) or `cubic-bezier(0.25, 0.1, 0.25, 1)`.
2. **Layered Depth Choreography**  
   Foreground typography, midground editorial photography, and background WebGL shaders move at calculated differential scroll velocities (parallax depth).
3. **Restrained Triggering**  
   Banish entrance animations on every single element. Group reveals into single, quiet spatial movements (e.g., entire text groups drifting gently upward in unison).
4. **Duration Values:**
   - Ambient shader motion: continuous, slow loops (10s–20s cycle).
   - Major section transitions: 800ms–1400ms.
   - Interactive hover states: 250ms–400ms.
5. **Accessibility Mandatory:**  
   Full compliance with `@media (prefers-reduced-motion: reduce)`. When triggered, all parallax and continuous WebGL rotations transition to serene static frames.

---

## 6. 3D & WebGL Philosophy

1. **Role: Atmospheric Resonance, Not a Tech Demo**  
   The WebGL canvas is a mood canvas, not an interactive arcade. It establishes serenity, biological vitality, and tactile beauty.
2. **Visual Metaphors:**
   - Translucent organic membranes.
   - Slow-moving cellular or liquid surfaces.
   - Subsurface scattering resembling hydrated, radiant dermal layers.
   - Soft caustic light refractions across frosted glass or water-like fluids.
3. **Absolute Bans in 3D:**
   - No floating 3D shiny spheres, chrome blobs, or crypto orbs.
   - No neon wireframes, particle cubes, or cybernetic grids.
   - No heavy 3D models that block content legibility or degrade mobile FPS.
4. **Performance & Architecture:**  
   The WebGL scene must live in a separate layer (`src/scenes/`, `src/shaders/`) isolated from DOM layout, targeting 60 FPS with graceful fallback on mobile or battery-saver mode.

---

## 7. Imagery Direction

1. **Art-Directed Beauty & Clinical Calm**  
   Photography should capture genuine skin textures, quiet treatment moments, bespoke architectural spaces, and natural daylight.
2. **Macro Details & Tactile Focus**  
   Close crops of botanical/scientific botanical extracts, water droplets on glass, soft fabric linens, and natural light falling across architectural stone.
3. **Authenticity Over Stock Clichés**  
   Strict ban on:
   - Models posing with oversized syringes or fake clinical goggles.
   - Generic smiling doctors looking into the camera holding clipboards.
   - Over-retouched, plasticized, airbrushed faces.

---

## 8. UI & Component Rules

1. **Architectural Buttons**  
   Buttons must look crisp and bespoke, not like mobile app pill buttons:
   - Minimalist rectangular or micro-radius (`rounded-[1px]` or `rounded-none`).
   - Hairline borders (`border border-stone-800/20`) or rich solid deep charcoal surfaces with warm ivory text.
   - Generous internal padding and quiet hover transitions (subtle opacity or background slide, never scale-pop).
2. **Banish Card Overload**  
   Do not wrap every piece of content in a card container. Use subtle horizontal rules (`border-stone-300/40`), typography scale differences, and spatial offset to separate information.
3. **Quiet, Unobtrusive Navigation**  
   A minimal, refined top header that blends seamlessly into the background canvas without heavy solid backgrounds or thick glass blurs.
4. **Primary CTA Dominance**  
   One unmistakable, elegant call to action (e.g., *"Request Consultation"* or *"Explore Treatments"*), styled with supreme restraint.

---

## 9. Project-Specific Anti-Patterns

Any implementation displaying these patterns will be rejected:

| Anti-Pattern | Why It Is Banned | Correct Luxury Approach |
|---|---|---|
| **Pill badges over headings** | Cheapens the site to look like a generic SaaS product. | Use a clean, tracked uppercase typographic line or zero eyebrow. |
| **Cards inside cards inside cards** | Causes boxed visual clutter and destroys negative space. | Free-standing typography and imagery separated by open space. |
| **SaaS neon/purple gradients** | Incompatible with clinical credibility and spa serenity. | Warm ivory, cream, muted taupe, and subtle mineral undertones. |
| **Fake metallic gold gradients** | Looks dated, tacky, and artificial. | Refined champagne, warm stone, and polished architectural neutrals. |
| **Floating 3D spheres / orbs** | Obvious generic WebGL demo trope. | Organic translucent liquid membranes, subtle dermal refractions. |
| **Smeared glassmorphism everywhere** | Creates visual mush and harms readability. | Crisp solid surfaces or high-opacity matte tones with hairline borders. |
| **Symmetrical alternating zigzag sections** | Predictable, templated, and boring layout rhythm. | Asymmetric editorial compositions, shifting container widths. |
| **Generic smiling doctor stock photos** | Completely erodes luxury trust. | High-end editorial beauty photography, architectural details, macro skin. |
| **Bouncy spring animations** | Disrupts the calm, serene atmosphere. | Smooth, decelerating cinematic curves (ease-out-expo). |
