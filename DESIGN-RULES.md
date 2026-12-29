# Novair Crazy Design Rules
Default style for every website: Awwwards-level immersive, never a generic template.

## Core
- Scroll is the story: pinned sections, scroll-driven scenes, parallax layers.
- One hero object/product that moves, rotates, breaks, opens, or transforms while scrolling.
- Huge editorial typography, few words, full-screen scenes, generous negative space.
- Luxury/art direction first: one strong color world, one accent, film-like lighting.
- Every section must move: reveal, mask, scale, rotate, marquee, or shader transition.
- Smooth scroll with Lenis, custom cursor when suitable, preloader for heavy scenes.
- Canvas/WebGL scene in hero or key section: Three.js, OGL, or custom shaders.
- Configurators and product pages are experiences, not forms.
- Arabic sites: RTL layout, Arabic display font, same cinematic level.

## Forbidden
- Generic SaaS landing: hero + 3 cards + pricing + footer with no motion.
- Default purple/blue gradients, stock-looking cards, tiny headings.
- Static sections with only fade-in.

## Reference taste
Read references/design-examples/ before designing: alpine residences, aged cheese cave, cherry chocolate, car configurator.
Match their level: cinematic scroll, WebGL/canvas, editorial type, product storytelling.

## Quality bar (mandatory)
- Single-file sites: at least 60KB of real code. Under that is unfinished.
- Load GSAP + ScrollTrigger + Lenis from CDN and actually use them.
- Real photography from Unsplash/【entity-Pexels¦canonical_name=Pexels】, at least 5 images, never colored boxes or emoji as visuals.
- At least 5 full-screen scenes: hero, story pinned section, horizontal or marquee section, product/menu section, closing CTA.
- Hero: huge type over a real image or canvas scene, not text on flat color.
- Arabic display font from Google Fonts for Arabic brands.
- After building, open the page, check every section scrolls and animates, fix errors, then report file size.
