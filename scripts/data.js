/**
 * ============================================================================
 * PORTFOLIO DATA — SINGLE FILE TO CUSTOMIZE
 * ============================================================================
 *
 * Profile and the 4 featured projects are populated with Sidney's real GitHub
 * repositories (@sxia123). Experience, Test Scores, contact links, and
 * remaining Activity details still use clearly marked editable placeholders.
 *
 * Tips:
 * - Add your last name, email, LinkedIn, X, and resume link in `profile`.
 * - Each project includes a `screenshots` array (3 PNGs each under
 *   `assets/projects/<id>/01..03.png`) for the 3D flippable card gallery.
 * - Leave `links.live` as "" when a project has no public deployment — the UI
 *   automatically hides the Live Demo link.
 * - Activity `icon` accepts:
 *   "trophy" | "code" | "users" | "globe" | "heart" | "award"
 * - Activity `size` accepts: "wide" | "normal"
 */

window.PORTFOLIO_DATA = {
  // --------------------------------------------------------------------------
  // 1. PROFILE / HERO INTRO
  // --------------------------------------------------------------------------
  profile: {
    // Editable: add your last name if you'd like
    name: "Sidney",
    initials: "SX",
    handle: "@sxia123",
    role: "Student Developer · Robotics & Full-Stack Web",
    headline: "Hi, I'm Sidney, and I build things",
    subheadline: "Programming Lead FIRST Team 2791, Investor, Full-Stack Dev.",
    availability: "Open to Internships & Collaborations (Editable)",
    location: "United States (Editable)",
    // Editable placeholder contact & social links
    email: "sidneyxia1@gmail.com",
    // Point this to a local PDF (e.g. "./assets/resume.pdf") or hosted link
    resumeUrl: "resume.html",
    social: {
      github: "https://github.com/sxia123",
      linkedin: "",
      x: "https://x.com/yourhandle", // Editable placeholder
    },
    quickStats: [
      { value: "4", label: "Featured Projects" },
      { value: "98+", label: "Commits (Top 2)" },
      { value: "2791", label: "FRC Robotics Team" },
    ],
    codeSnippets: [
      {
        id: "profile",
        label: "profile.ts",
        filename: "profile.ts",
        code: `export const developer = {
  name: "Sidney",
  github: "@sxia123",
  role: "Student Developer",
  focus: ["Full-Stack", "Systems", "AI / ML", "DevTools"],
  robotics: "FIRST Team 2791 (Shaker Robotics)",
  stack: ["TypeScript", "Python", "React", "Supabase"],
};`,
      },
      {
        id: "projects",
        label: "projects.sh",
        filename: "projects.sh",
        code: `$ gh repo list sxia123 --featured

01  WARP                Full-Stack   TypeScript · React · Vite
02  F1 2026 2D Sim      Systems      Python · Canvas · Physics
03  Vouch               AI / ML      React 19 · Supabase · Gemini
04  LangGraph Blocks    DevTools     Python · AST · LangGraph`,
      },
      {
        id: "stack",
        label: "stack.json",
        filename: "stack.json",
        code: `{
  "languages": ["TypeScript", "Python", "JavaScript", "SQL"],
  "frontend": ["React 19", "Vite", "Tailwind v4", "HTML5 Canvas"],
  "backend": ["Supabase", "Vercel Functions", "OSRM", "Open-Meteo"],
  "aiAndTools": ["Gemini API", "LangGraph", "Git", "Robotics"]
}`,
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 2. MAJOR CODING PROJECTS (EXACTLY 4)
  // --------------------------------------------------------------------------
  projects: [
    {
      id: "warp",
      number: "01",
      title: "WARP",
      category: "Full-Stack",
      year: "2026",
      status: "Live · Hackstead Winterfest",
      tagline: "Winter alerts, commute ice risk, and DOT salt dispatch across all 50 US states.",
      summary:
        "Built for Hackstead Winterfest: a dual-mode winter storm operations web app combining driver commute ice-risk checks, 48-hour weather timelines, and county DOT salt dispatch estimates with CSV export.",
      description:
        "WARP unifies public driver safety and municipal winter road operations in one interface. Drivers can inspect live road-risk conditions and run A→B OSRM commute checks across a 48-hour forecast timeline, while Crew / County DOT users toggle into border overlays, salt tonnage and truckload calculators, and RFC-4180 CSV dispatch exports — plus an archived April 2023 Montréal ice storm replay.",
      highlights: [
        "Dual Driver vs. Crew / County DOT mode tailoring alerts, borders, and controls to each workflow.",
        "A→B OSRM commute ice-risk checker paired with a 48-hour precipitation and freeze timeline.",
        "50-state + DC DOT salt tonnage and truckload estimator with RFC-4180 CSV dispatch export.",
        "Archived April 2023 Montréal ice storm replay for stepping through historical storm severity.",
      ],
      tech: ["TypeScript", "React", "Vite", "Vercel", "OSRM", "Open-Meteo"],
      metrics: [
        { value: "50+", label: "US States + DC" },
        { value: "45", label: "Git Commits" },
      ],
      links: {
        github: "https://github.com/sxia123/Hackstead-Winterfest",
        live: "https://hackstead-winterfest.vercel.app",
      },
      accentColor: "#635BFF",
      screenshots: [
        {
          src: "assets/projects/warp/01.png",
          alt: "WARP Driver mode live US and Canada winter ice-risk heatmap with 48-hour forecast scrubber and risk legend",
          caption: "Driver mode live US & Canada winter ice-risk heatmap with 48-hour forecast scrubber, snow/rain toggle, and risk legend.",
        },
        {
          src: "assets/projects/warp/02.png",
          alt: "WARP Crew mode County and Town DOT Dispatch during the Montreal April 5-6 2023 ice storm replay with salt calculator",
          caption: "County & Town DOT Dispatch (Crew mode) during the Montréal April 5–6, 2023 ice storm replay with 32,173 color-coded roads, 598.2 tons (~60 truckloads) salt calculator, 13% less salt savings, CSV export, and QC DOT rules.",
        },
        {
          src: "assets/projects/warp/03.png",
          alt: "WARP Check My Commute A to B route ice check from Anchorage to Girdwood along AK-1",
          caption: "Check My Commute A→B route ice check from Anchorage, AK to Girdwood, AK along AK-1 showing high-risk stretches, road temperatures, and 48-hour icing window.",
        },
      ],
      mockupType: "dashboard",
      mockupData: {
        title: "WARP Winter Risk Monitor",
        status: "50 States + DC · Live",
        kpis: [
          { label: "Coverage", value: "50+ DC", delta: "OSRM" },
          { label: "Forecast", value: "48 hrs", delta: "Timeline" },
          { label: "Export", value: "CSV", delta: "RFC-4180" },
        ],
        bars: [34, 48, 62, 58, 76, 88, 71, 64, 52, 69, 81, 45],
      },
    },
    {
      id: "f1sim2d",
      number: "02",
      title: "F1 2026 2D Simulator",
      category: "Systems",
      year: "2026",
      status: "Active · Zero-Dep Engine",
      tagline: "Perpetual 2D Formula 1 physics and Team Principal simulator built around 2026 FIA regulations.",
      summary:
        "A high-DPI 60fps 2D Formula 1 race engine and career simulator modeling 2026 active aerodynamics, Overtake Mode battery harvesting, 22-car slipstream packs, and multi-season management with zero runtime dependencies.",
      description:
        "Built on a zero-dependency Python standard-library server and custom HTML5 Canvas engine, F1 2026 2D Simulator recreates 2026 regulation mechanics end-to-end: switching between X-Mode and Z-Mode active aero, +0.5 MJ Overtake Mode boosts from 290 to 355+ km/h, pack slipstream/tow physics across to-scale circuits, and persistent Team Principal career archives.",
      highlights: [
        "2026 active aerodynamics (X-Mode / Z-Mode) and Overtake Mode (+0.5 MJ harvest, 290→355+ km/h).",
        "22-car slipstream and tow dynamics racing on to-scale 2D circuit layouts.",
        "60fps High-DPI HTML5 Canvas renderer paired with a zero-dependency Python stdlib backend.",
        "Full Team Principal career mode with multi-season standings, stats, and historical archive.",
      ],
      tech: ["Python", "HTML5 Canvas", "JavaScript", "CSS", "Physics Engine"],
      metrics: [
        { value: "0", label: "Runtime Deps" },
        { value: "53", label: "Git Commits" },
      ],
      links: {
        github: "https://github.com/sxia123/F1Sim2D",
        live: "",
      },
      accentColor: "#FF5A5F",
      screenshots: [
        {
          src: "assets/projects/f1sim2d/01.png",
          alt: "F1 2026 2D Simulator live Interlagos circuit map during Sprint Qualifying SQ1 with timing tower and pit wall console",
          caption: "Live Interlagos 2D circuit map during Sprint Qualifying (SQ1) with timing tower, green/purple sector splits, DRS telemetry, and dual-car pit wall console.",
        },
        {
          src: "assets/projects/f1sim2d/02.png",
          alt: "F1 2026 2D Simulator Official Hall of Fame and Race Archives spanning 2026 to 2035",
          caption: "Official Hall of Fame & Race Archives spanning 10 simulated seasons (2026–2035) with champions summary cards and Grand Prix results.",
        },
        {
          src: "assets/projects/f1sim2d/03.png",
          alt: "F1 2026 2D Simulator Team Principal Technical R&D view with circuit setup tuning and factory upgrade tracks",
          caption: "Team Principal Technical R&D view featuring circuit DNA setup tuning, factory upgrade tracks, and the Constructor Performance Index.",
        },
      ],
      mockupType: "graph",
      mockupData: {
        title: "2026 Active Aero Loop",
        status: "60fps · Zero Deps",
        nodes: [
          { id: "harvest", label: "Harvest", x: 18, y: 50, value: "+0.5 MJ" },
          { id: "xmode", label: "X-Mode", x: 50, y: 26, value: "Straight" },
          { id: "zmode", label: "Z-Mode", x: 50, y: 74, value: "Corner" },
          { id: "overtake", label: "Overtake", x: 82, y: 50, value: "355 km/h" },
        ],
        edges: [
          ["harvest", "xmode"],
          ["harvest", "zmode"],
          ["xmode", "overtake"],
          ["zmode", "overtake"],
        ],
        series: [22, 35, 48, 63, 71, 66, 79, 88, 92, 96],
      },
    },
    {
      id: "vouch",
      number: "03",
      title: "Vouch",
      category: "AI / ML",
      year: "2026",
      status: "Live · PWA",
      tagline: "Friend-squad study accountability app with healthy daily caps and AI proof-of-work verification.",
      summary:
        "A mobile-first PWA for 2–12 person study squads combining anti-burnout daily point caps, 14-day rolling baselines, Gemini-powered Teach-Back recall checks, and an Instagram-style receipt feed.",
      description:
        "Vouch replaces toxic study-hour grinding with sustainable consistency. Leaderboards cap public points at 6–8 healthy hours per day, 14-day rolling baselines and Ignition bonuses reward showing up early, and lightweight proof-of-work runs through photo notes or an AI Teach-Back recall quiz backed by /api/verify.ts and Gemini.",
      highlights: [
        "Anti-burnout squad leaderboard capping public daily points at 6–8 healthy study hours.",
        "14-day rolling baseline and Ignition bonuses designed to reward starting sessions fast.",
        "Lightweight proof-of-work via photo notes or AI Teach-Back recall quiz (/api/verify.ts + Gemini).",
        "Instagram-style squad receipt feed supporting co-op weekly goals for 2–12 friends.",
      ],
      tech: ["React 19", "TypeScript", "Tailwind v4", "Supabase", "Vercel", "Gemini"],
      metrics: [
        { value: "2–12", label: "Friend Squads" },
        { value: "6–8h", label: "Healthy Daily Cap" },
      ],
      links: {
        github: "https://github.com/sxia123/Vouch",
        live: "https://vouch-lac.vercel.app",
      },
      accentColor: "#00A67E",
      screenshots: [
        {
          src: "assets/projects/vouch/01.png",
          alt: "Vouch light-mode squad receipt feed showing live study stories and verified proof-of-work card",
          caption: "Light-mode squad receipt feed showing live study stories, verified proof-of-work card with +85 PTS, Fast-Start & Co-Op badges, daily cap, and leaderboard rail.",
        },
        {
          src: "assets/projects/vouch/02.png",
          alt: "Vouch Squad Board Late Night Lab and Lib with Weekly Co-Op goal bar and ranked leaderboard",
          caption: "Squad Board (Late Night Lab & Lib) featuring the 104% Weekly Co-Op goal bar, healthy 6h/7h/8h daily cap controls, top-3 podium with comeback boosts, and ranked leaderboard.",
        },
        {
          src: "assets/projects/vouch/03.png",
          alt: "Vouch dark-mode Focus Studio with Fast-Start Ignition Bonus timer and session launcher",
          caption: "Dark-mode Focus Studio with Fast-Start Ignition Bonus timer (04:54), subject chips, SHRINK TO 2M prompt, live co-op bonus indicator, and session launcher.",
        },
      ],
      mockupType: "pipeline",
      mockupData: {
        title: "AI Proof-of-Work Flow",
        status: "Gemini · /api/verify.ts",
        stages: [
          { name: "Start Session", latency: "Ignition", status: "done" },
          { name: "Log Notes", latency: "Photo/Text", status: "done" },
          { name: "Teach-Back", latency: "Gemini", status: "done" },
          { name: "Squad Vouch", latency: "Feed", status: "active" },
        ],
      },
    },
    {
      id: "langgraph-blocks",
      number: "04",
      title: "LangGraph Blocks",
      category: "Developer Tools",
      year: "2026",
      status: "Alpha · MIT License",
      tagline: "Scratch/Blockly-style structured visual workflows that compile cleanly to LangGraph Python.",
      summary:
        "A visual workflow studio and AST compiler that turns nested Scratch/Blockly-style control blocks into readable LangGraph Python targeting both StateGraph and Functional API (@entrypoint/@task).",
      description:
        "Instead of messy free-form node graphs with fragile edge wiring, LangGraph Blocks models agent workflows as nested structured blocks — If/Else, bounded Repeat Until loops, Parallel Branches, and Human Approval interrupts. A canonical JSON AST compiles cleanly to both StateGraph and Functional API Python, alongside an exec()-free in-memory runtime builder and a zero-dependency local Studio UI.",
      highlights: [
        "Nested structured blocks (If/Else, bounded Repeat Until, Parallel Branches, Human Approval).",
        "Canonical JSON AST compiling cleanly to both StateGraph and Functional API (@entrypoint/@task).",
        "exec()-free in-memory runtime builder for safer local execution and testing.",
        "Zero-dependency local Studio UI for authoring, inspecting state keys, and exporting Python.",
      ],
      tech: ["Python 3.11+", "LangGraph", "AST Compiler", "HTML", "Zero-Dep UI"],
      metrics: [
        { value: "2", label: "Compile Targets" },
        { value: "0", label: "Core Deps" },
      ],
      links: {
        github: "https://github.com/sxia123/langgraph-blocks",
        live: "",
      },
      accentColor: "#00D4FF",
      screenshots: [
        {
          src: "assets/projects/langgraph-blocks/01.png",
          alt: "LangGraph Blocks structured Studio block editor with the Support Refund and HITL workflow loaded",
          caption: "Structured Studio block editor with the Support Refund + HITL workflow loaded (18-block palette, nested If / Else, tool calls, and Human Approval).",
        },
        {
          src: "assets/projects/langgraph-blocks/02.png",
          alt: "LangGraph Blocks live Python StateGraph code generation drawer showing AgentState TypedDict keys",
          caption: "Live Python StateGraph code generation drawer showing synthesized AgentState(TypedDict) keys and template rendering alongside the block canvas.",
        },
        {
          src: "assets/projects/langgraph-blocks/03.png",
          alt: "LangGraph Blocks local HITL simulation paused at interrupt with Approve and Reject callout and execution trace",
          caption: "Local HITL simulation paused at interrupt() with Approve/Reject callout, numbered execution trace (steps 1–5), and live thread state JSON.",
        },
      ],
      mockupType: "terminal",
      mockupData: {
        title: "langgraph-blocks compiler",
        status: "MIT · Python 3.11+",
        prompt: "~/langgraph-blocks",
        lines: [
          { type: "cmd", text: "$ lgb compile workflow.json --target both" },
          { type: "info", text: "Validating canonical AST (6 blocks, 0 cycles)..." },
          { type: "ok", text: "✓ StateGraph output      -> out/graph.py" },
          { type: "ok", text: "✓ Functional API output  -> out/flow.py" },
          { type: "ok", text: "✓ In-memory runtime      -> exec()-free OK" },
          { type: "muted", text: "Targets ready. Studio UI running locally." },
        ],
      },
    },
  ],

  // --------------------------------------------------------------------------
  // 3. EXPERIENCE TIMELINE
  // --------------------------------------------------------------------------
  experience: [
    {
      id: "american-tech-lab",
      role: "Software Engineering Intern",
      company: "American Technology Labs Inc.",
      location: "Remote",
      period: "November 2026 – Present",
      type: "Internship",
      summary:
        "Refactored core application UI components to improve maintainability, visual consistency, and user experience — shipped directly to production.",
      bullets: [
        "Refactored existing UI components and layout flows for cleaner code structure and sharper usability.",
        "Collaborated with the team to review, test, and push refactored UI changes to production.",
      ],
      tech: ["Frontend", "UI Refactoring", "Production"],
      accent: "#635BFF",
      links: [
        {
          label: "sb.amtechlabs.com",
          url: "https://sb.amtechlabs.com/",
        },
      ],
    },
    {
      id: "frc-2791",
      role: "Programming Lead",
      company: "FIRST Robotics — Team 2791 (Shaker Robotics)",
      location: "Shaker Robotics",
      period: "2025 – Present · 250+ hrs",
      type: "Leadership",
      summary:
        "Currently leading a 15+ student programming subteam with over 250+ hours of hands-on robotics engineering. Won the 2026 Innovation in Control Award as Assistant Programming Lead under the mentorship of Angad.",
      bullets: [
        "Dedicated 250+ hours across build, testing, and competition seasons developing robot software and control systems.",
        "Won the 2026 Innovation in Control Award as Assistant Programming Lead with mentorship from Angad.",
        "Now leading and mentoring a programming subteam of over 15 students.",
      ],
      tech: ["Java", "Control Systems", "Git", "Robotics"],
      accent: "#00D4FF",
      links: [
        {
          label: "Mentored by Angad (Codeberg)",
          url: "https://codeberg.org/tendulkar",
        },
      ],
    },
    {
      id: "hackathons",
      role: "Hackathon Builder & Co-Developer",
      company: "ConstructEd & Hackstead: Winterfest",
      location: "Development Group (4 total)",
      period: "2026",
      type: "Hackathons",
      summary:
        "Build and ship rapid software prototypes alongside a tight-knit development group of 3 friends, competing in ConstructEd and Hackstead: Winterfest (where we built WARP).",
      bullets: [
        "Competed in ConstructEd and Hackstead: Winterfest, turning ideas into deployed, working apps under tight deadlines.",
        "Collaborate closely in a development group with 3 friends, including Sourish.",
      ],
      tech: ["Hackathons", "Rapid Prototyping", "Full-Stack", "Teamwork"],
      accent: "#00A67E",
      links: [
        {
          label: "Sourish's Site (sourish.app)",
          url: "https://sourish.app/",
        },
      ],
    },
  ],

  // --------------------------------------------------------------------------
  // 4. STANDARDIZED TEST SCORES & ACADEMICS
  // --------------------------------------------------------------------------
  testScores: {
    intro: "",
    disclaimer: "",
    items: [
      {
        id: "psat",
        test: "PSAT/NMSQT",
        scoreDisplay: "1500",
        numericScore: 1500,
        maxScore: 1520,
        percentile: "99%",
        date: "October 2026",
        badge: "99%",
        details: "",
      },
      {
        id: "apwh",
        test: "AP World History (APWH)",
        scoreDisplay: "5",
        numericScore: 5,
        maxScore: 5,
        percentile: "Highest Possible Score",
        date: "May 2025",
        badge: "5 / 5",
        details: "College Board AP World History: Modern Exam.",
      },
      {
        id: "gpa",
        test: "Unweighted GPA",
        scoreDisplay: "97",
        numericScore: 97,
        maxScore: 100,
        percentile: "Hardest Classes Offered",
        date: "Cumulative",
        badge: "97 / 100",
        details: "Taking the hardest classes offered.",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 5. OTHER ACTIVITIES & ACHIEVEMENTS (BENTO GRID)
  // --------------------------------------------------------------------------
  activities: [
    {
      id: "history-bowl",
      category: "Academic Competition",
      title: "History Bowl",
      role: "Treasurer",
      period: "Ongoing",
      summary:
        "Manage team finances and compete at regional, national, and international history competitions.",
      highlight: "2nd Place Regionals · 2× Nationals & International History Olympiad Qualifier",
      icon: "trophy",
      size: "normal",
    },
    {
      id: "investing",
      category: "Finance · Markets",
      title: "Independent Investor",
      role: "Early Investor · Quantum Computing",
      period: "3-Year Track Record",
      summary:
        "Generated over $8,000 in profit and achieved an 8× return on invested capital over 3 years as a prospective early investor focused on quantum computing and emerging technology.",
      highlight: "$8,000+ profit · 8× return in 3 years",
      icon: "award",
      size: "normal",
    },
    {
      id: "model-un",
      category: "Diplomacy · Debate",
      title: "Model United Nations",
      role: "Active Member",
      period: "February 2027",
      summary:
        "Research international policy, draft resolutions, and practice collaborative diplomacy. Selected to attend Global Citizens Model United Nations (GCMUN) in February.",
      highlight: "Attending Global Citizens Model UN (Feb)",
      icon: "globe",
      size: "normal",
    },
    {
      id: "food-bank",
      category: "Community Service",
      title: "Regional Food Bank",
      role: "Volunteer",
      period: "150+ Hours",
      summary:
        "Dedicated 150+ hours sorting, packing, and distributing food for local families—giving back directly to the community is something I genuinely value.",
      highlight: "150+ community service hours",
      icon: "heart",
      size: "normal",
    },
  ],
};
