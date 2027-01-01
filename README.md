# Sidney — Coding Portfolio

A clean, modern, Stripe-inspired software engineering portfolio built with plain HTML, CSS, and vanilla JavaScript — zero build step and zero runtime dependencies required.

## Structure

```text
Portfolio/
├── index.html                    # Semantic page structure, bottom tab nav & accessible modal
├── styles/
│   ├── tokens.css                # Color palette, typography, spacing, square button & shadow tokens
│   ├── base.css                  # Reset, floating bottom tab bar, buttons, badges & reveal animations
│   └── sections.css              # Angled hero, 3D flippable cards, gallery modal, timeline, scores & bento grid
├── scripts/
│   ├── data.js                   # Single source of truth for all portfolio content
│   ├── canvas-mesh.js            # Animated Stripe-style flowing gradient mesh canvas
│   └── main.js                   # Hydration, 3D card flip/galleries, filters, tabs, modal & scroll-spy
├── assets/
│   └── projects/
│       ├── warp/01..03.png       # WARP screenshots
│       ├── f1sim2d/01..03.png    # F1 2026 2D Simulator screenshots
│       ├── vouch/01..03.png      # Vouch screenshots
│       └── langgraph-blocks/     # LangGraph Blocks screenshots (01..03.png)
└── README.md
```

## Featured Projects

1. **WARP** (`Full-Stack`) — 50-state winter road-risk alerts, OSRM commute ice-risk checks, DOT salt dispatch calculator with CSV export, and storm replay.
2. **F1 2026 2D Simulator** (`Systems`) — Zero-dependency 2D F1 physics and Team Principal simulator built around 2026 active aerodynamics and Overtake Mode.
3. **Vouch** (`AI / ML`) — Friend-squad study accountability PWA with anti-burnout daily caps and Gemini AI Teach-Back verification.
4. **LangGraph Blocks** (`Developer Tools`) — Scratch/Blockly-style visual workflow editor compiling canonical JSON ASTs to LangGraph Python.

## Sections

1. **Hero / Intro (`#top`)** — Flush full-bleed animated mesh backdrop, headline, quick stats, profile card, and interactive tabbed code preview (`profile.ts`, `projects.sh`, `stack.json`).
2. **Featured Projects (`#projects`)** — 4 **3D flippable project cards** with category filters, multi-screenshot front preview, flipped back-face thumbnail gallery & highlights, and a full detail modal.
3. **Experience (`#experience`)** — Chronological timeline (editable placeholders + FIRST Robotics Team 2791 entry).
4. **Test Scores (`#scores`)** — High-contrast dark `#0A2540` band with animated score bars and tabular numerals (editable placeholders).
5. **Other Activities (`#activities`)** — Responsive bento grid featuring FIRST Robotics Team 2791, Hackstead Winterfest, GitHub open source, and editable placeholders.
6. **Contact & Footer (`#contact`)** — One-click copy-email CTA with toast feedback, social links, and quick section navigation.
7. **Floating Bottom Tab Bar (`#bottom-nav`)** — Fixed dock with scroll-spy active section highlighting and compact Contact button (no top header).

## Local Preview

Open `index.html` directly in a browser, or run a lightweight local server from the project root:

```bash
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Customizing Your Content

Edit only [`scripts/data.js`](./scripts/data.js) — everything on the page renders from `window.PORTFOLIO_DATA`:

- **`profile`**: Add your full name, location, email, LinkedIn, X, and resume link.
- **`projects`**: Update descriptions, metrics, links (leave `live: ""` to hide the Live Demo link), and `screenshots` (`src`, `alt`, `caption`).
- **`experience`**, **`testScores`**, **`activities`**: Replace any entries marked `(Editable)` or `Placeholder` with your verified details.

## Notes

- Respects `prefers-reduced-motion` (freezes the hero mesh into a static frame and replaces 3D card rotation with clean fades).
- Copy-to-clipboard falls back cleanly when opened over `file://`.
