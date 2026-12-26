# Homepage Hero Visual Concepts: Premium Medical Spa

**Status:** Exploratory Concept Document (Hero Exploration Only)  
**Reference Alignment:** `DESIGN.md`, `PROJECT.md`, `AGENTS.md`, `design-taste-frontend`  
**Purpose:** Define three distinct, high-aesthetic animated-background directions for the homepage hero prior to technical implementation.

---

## Concept 1 — Liquid Membrane (Atmospheric Fluid Surface)

An expansive, ambient WebGL surface that evokes living cellular hydration, gentle dermal tension, and serene biological vitality.

1. **Visual Composition:**  
   Full-bleed viewport canvas with continuous organic fluid contours. The surface fills the entire screen, serving as an atmospheric canvas rather than a distinct object. Left-anchored editorial typography sits above the fluid, balanced by generous right-hand negative space where light refractions pool.
2. **Background Behavior:**  
   Continuous, hyper-slow simplex-noise displacement (12s–18s cycles). Surface normals simulate pearl-like specular sheen and dermal subsurface glow, slowly undulating between warm ivory (`#FBF9F5`) and faint rose/champagne undertones.
3. **Typography Placement:**  
   Left-aligned editorial cluster:
   - *Placeholder Claim:* `[EDITORIAL SERIF HEADLINE — 2 TO 3 STAGGERED LINES]`
   - *Meta Tag:* Understated uppercase micro-sans label above (`CLINICAL AESTHETICS & DERMATOLOGY`).
   - *Narrative:* Compact single-sentence descriptor below with an architectural hairline CTA.
4. **Interaction Behavior:**  
   High-viscosity fluid inertia: subtle cursor movement induces gentle, slow-attenuating surface ripples with high damping. Zero frantic particle trails or bouncy wavelets.
5. **Scroll Transition Out of Hero:**  
   On scroll, the liquid membrane slows its oscillation and smoothly parallax-drifts upward (`y: -20%`), gradually cross-fading into the solid ivory canvas of the subsequent section.
6. **Likely Technical Approach:**  
   Full-screen GLSL fragment shader rendered onto a single Three.js plane, using procedural raymarching or vertex noise displacement with PBR lighting calculations.
7. **Main Performance Risk:**  
   GPU fill-rate exhaustion on high-density Retina/4K displays if canvas resolution is unthrottled (mitigation: clamp device pixel ratio to `Math.min(window.devicePixelRatio, 1.75)`).
8. **Why It Suits a Premium Medical Spa:**  
   Captures the scientific essence of hydration, cellular renewal, and tranquil luxury without presenting artificial clinical equipment or distracting 3D gimmicks.

---

## Concept 2 — Translucent Sculpture (Organic Dermal Monument)

A monumental, sculptural centerpiece inspired by high-end cosmetic formulation CGI, translucent biomembranes, and architectural elegance.

1. **Visual Composition:**  
   Asymmetric 65/35 spatial split. A monumental, organic, glass-and-pearl translucent ribbon sculpture anchors the right-to-center quadrant, while the left third remains open for high-contrast editorial typography that subtly overlaps the sculpture's front fold.
2. **Background Behavior:**  
   A serene, static soft cream background (`#F4F0E8`). The translucent sculpture executes an almost imperceptible continuous rotation (~0.04 rad/s) combined with slow, rhythmic morphing along its edges like a living collagen ribbon.
3. **Typography Placement:**  
   Left-anchored typography block. The primary editorial serif headline overlaps the refractive front edges of the sculpture, creating optical depth and tactile material contrast through subtle backdrop transmission.
4. **Interaction Behavior:**  
   Subtle 3-axis rotational parallax tied to mouse position (constrained to max ±4 degrees). Delicate specular highlights glint along the faceted curves as the pointer glides across the viewport.
5. **Scroll Transition Out of Hero:**  
   Pinned scroll choreography: the sculpture gently scales down (`scale: 0.94`) and recedes into the background depth while the headline drifts upward, creating a seamless threshold into the treatments overview.
6. **Likely Technical Approach:**  
   Procedural Three.js parametric mesh or optimized glTF asset utilizing `MeshPhysicalMaterial` (transmission, roughness, and dispersion) or custom refraction/fresnel shaders.
7. **Main Performance Risk:**  
   Physical light transmission and multi-pass refraction shaders can strain mobile GPUs and lower-power integrated laptop chipsets.
8. **Why It Suits a Premium Medical Spa:**  
   Echoes the luxury visual standards of prestige beauty and biotech campaigns (e.g., Augustinus Bader, La Prairie), projecting bespoke craftsmanship and medical prestige.

---

## Concept 3 — Shader + Photography (Cinematic Editorial Portraiture)

A high-fashion editorial beauty portrait integrated into an animated shader canvas, keeping human warmth and authentic skin radiance at the emotional center.

1. **Visual Composition:**  
   Editorial magazine cover framing. An offset vertical portrait frame (4:5 aspect ratio) occupies the right-center area, showcasing natural skin texture, calm posture, and serene daylight. The left side features expansive ivory whitespace with layered editorial typography that slightly crosses the image boundary.
2. **Background Behavior:**  
   Base ivory field. Across the photograph, a gentle WebGL post-processing shader generates slow caustic light passes and microscopic organic heat/fluid distortion along the perimeter, seamlessly merging the photo's edge into the page canvas.
3. **Typography Placement:**  
   Left-column editorial typography stack with a deliberate baseline intersection across the left margin of the portrait, mimicking high-end fashion print layouts (e.g., Vogue, Kinfolk).
4. **Interaction Behavior:**  
   2.5D depth-map parallax: subtle cursor movement shifts the portrait's foreground and background at distinct depths, accompanied by a faint caustic light shimmer across the cheekbones.
5. **Scroll Transition Out of Hero:**  
   Smooth continuous parallax: the portrait moves upward at a differentiated speed (`y: -30%`) while the typography quietly dissolves upward, smoothly introducing the clinic's philosophy section.
6. **Likely Technical Approach:**  
   DOM container with a WebGL canvas overlay running a custom fragment shader that samples the photograph texture and a grayscale depth map for parallax distortion and caustic light sweep.
7. **Main Performance Risk:**  
   High-resolution photo texture payloads causing initial load stutter or memory pressure if images are not strictly optimized and responsive (WebP/AVIF).
8. **Why It Suits a Premium Medical Spa:**  
   Places authentic human beauty and healthy skin at the center of the brand narrative, projecting immediate emotional connection, trust, and luxury fashion pedigree without feeling clinical or detached.
