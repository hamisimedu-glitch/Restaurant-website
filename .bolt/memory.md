# Project memory

## Product intent & audience

- Single-page luxury restaurant website ("Maison Solène") built with Vite + React, targeting guests seeking a high-end dining experience.
- Core signature features: cinematic 3D coffee-inspired hero, "The Pour" liquid-pour scroll motif, interactive book-flip menu with deep dish-detail layer, editorial storytelling, press/reviews carousel, and an immersive reservation modal.
- Audience expects warmth, artistry, and exclusivity — not generic restaurant templates.

## Brand personality & voice

- Warm, expensive, artistic; evokes an internationally recognized luxury restaurant.
- Coffee-inspired identity: espresso tones with champagne-gold accents — deliberately not monotonously brown.
- Short, memorable headlines (e.g., "Where Taste Becomes an Experience."); supporting copy is evocative and refined.

## Visual design & UX direction

- Palette: rich espresso backgrounds, warm gold lighting, champagne-gold typography; dark wood, marble, brass textures.
- Dark/light "room" toggle available in header and mobile navigation. Light mode is a warm porcelain, sunlit-editorial variant: porcelain backgrounds, muted terracotta, dark espresso text, softened gold — same restaurant identity, not a generic white theme; targeted contrast adjustments across hero, menu, dish detail, press section, and footer.
- Typography: oversized sophisticated display type in hero; elegant editorial styling elsewhere.
- Hero: full-screen cinematic 3D scene (signature dish / coffee cup), floating particles, depth of field, subtle cursor-driven camera movement; no split text-left/image-right layout.
- Scrolling: "The Pour" — espresso liquid shapes and wave-like reveals between sections via GSAP ScrollTrigger / Three.js / SVG-CSS masking; must stay intuitive, not slow or distracting.
- Menu (hardcover book, react-pageflip or equivalent): leather cover, embossed logo, page-curl animation, drag/swipe, 7 sections (Starters, Mains, Chef's Specials, Seafood, Desserts, Coffee & Beverages, Signature Drinks).
  - Clicking left/right side of the open spread flips to previous/next page (in addition to nav buttons and swipe).
  - Selecting a dish opens a cinematic detail layer (no page exit): full description, large imagery, cooking technique, pairing notes, preparation steps, animated rings/glow 3D effects, and a YouTube kitchen-search link for cooking videos.
  - Closing the menu also closes any open dish detail layer.
- Press & reviews carousel: rotating editorial quotes, publication highlights, accolades, manual navigation controls.
- Sections: horizontal-scroll food showcase, atmosphere gallery, editorial chef portrait.
- Interactions: magnetic CTAs, custom desktop cursor, scroll-triggered reveals, 3D tilt, liquid reveals, animated sticky nav (translucent espresso + blur on scroll); every animation purposeful.
- Reservation: premium modal with date/time/guests/contact fields, validation, confirmation state; correct singular/plural ("1 guest").
- Footer: dark espresso with gold type — logo, hours, contact, socials, newsletter, closing statement.
- Accessibility: reduced-motion respected; responsive desktop/tablet/mobile.

## Decisions, constraints & rationale

- Reservation requests persist server-side; guest personal details are private from the browser (public submission, secured storage).
- All interactive elements functional — no fake buttons or dead interactions.
- Imagery uses real loadable editorial photos, not placeholders.
- Cooking-video feature uses YouTube search links rather than embedded hosted videos (no owned video content).
- Theme toggle uses warm porcelain light theme rather than generic white to preserve brand warmth.
- Performance: lazy-load below-the-fold, optimized images, avoid layout shifts, clean up animations, light 3D assets for mobile.
- No extra UI/icon packages beyond lucide-react unless strictly necessary.

## Open questions & assumptions

- Restaurant identity (name, location, hours, contact) still placeholder/editorial content.
- Exact 3D hero object and Three.js vs. lighter CSS/SVG effects may be tuned on performance findings.
- Light-mode variants of 3D hero scenes and liquid-pour effects may need further tuning for visual consistency.
- Reservation system stores requests; no confirmation/booking backend assumed.
- Dish detail: actual cooking videos not embedded — YouTube search links assumed sufficient unless user provides specific video URLs.