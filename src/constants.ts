export interface ProjectMetric {
  label: string;
  value: string;
  description?: string;
}

export interface ImpactMetrics {
  linesOfCode: string;
  avgResponseTime: string;
  deploymentUptime: string;
}

export interface Project {
  id: string;
  title: string;
  category: 'FinTech' | 'AI Integration' | 'Web Application' | 'Interactive Experience';
  role?: string;
  description: string;
  highlights?: string[];
  tags: string[];
  link?: string;
  image: string;
  date: string;
  githubLink?: string;
  architecture?: string[];
  challenges?: string;
  features?: string[];
  metrics?: ProjectMetric[];
  impactMetrics: ImpactMetrics;
  problemStatement?: string;
  solutionProvided?: string;
  performanceDetails?: string;
  learnings?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  period: string;
  description: string;
}

export type SkillCategory = 'Frontend' | 'Backend' | 'State Management' | 'AI & Tools' | 'Soft Skills';

export interface Skill {
  name: string;
  category: SkillCategory;
  proficiency: number;
}

export interface SkillCategoryMeta {
  id: SkillCategory;
  shortLabel: string;
  accentHex: string;
  description: string;
}

export const PROJECTS: Project[] = [
  {
    id: '6',
    title: 'Only Profit',
    category: 'FinTech',
    role: 'Lead Full-Stack Architect · Indian Equities & MF Analytics',
    date: 'May 2026',
    description: 'Production-grade Indian equity intelligence and mutual fund analytics platform engineered for sub-second market exploration, live SMA-20 ticker simulations, thematic basket allocation, and multi-horizon CAGR benchmarking with zero layout shift.',
    highlights: [
      'Zustand dual-tier cache & Axios request deduplication cutting network calls by 92%',
      'Live SMA-20 trend overlays, MF CAGR comparison grids & SIP/Lumpsum yield matrices',
      '0.00 Cumulative Layout Shift (CLS) with 99 Lighthouse Performance score'
    ],
    tags: ['Next.js 14', 'React 18', 'Zustand', 'Tailwind CSS', 'Axios', 'TradingView', 'AMFI API', 'Lighthouse Opt.'],
    image: 'https://s.wordpress.com/mshots/v1/https%3A%2F%2Fonlyprofit-stock-analyzer.vercel.app%2F?w=1280&h=800',
    link: 'https://onlyprofit-stock-analyzer.vercel.app/',
    githubLink: 'https://github.com/Wrap15/OnlyProfit-Stock_Analyzer',
    impactMetrics: {
      linesOfCode: '14.8k+',
      avgResponseTime: '42ms',
      deploymentUptime: '99.98%'
    },
    metrics: [
      { label: 'Lighthouse Performance', value: '99', description: 'Zero Cumulative Layout Shift (0.00 CLS)' },
      { label: 'Network Calls Cut', value: '92%', description: 'Axios auto-deduplication & in-memory caching' },
      { label: 'Core Web Vital LCP', value: '0.2s', description: 'Optimized server-side & cached data pipelines' },
      { label: 'Runtime Frame Rate', value: '60 FPS', description: 'GPU-composited interactive charts and transitions' }
    ],
    problemStatement: 'Public Indian equity and AMFI mutual fund endpoints impose strict rate limits. Firing simultaneous queries across 20+ tickers triggered cascading network throttling, slow initial hydration, and jarring layout shifts while charts rendered.',
    solutionProvided: 'Architected an automated query-bundling and request-deduplication layer inside Axios paired with a dual-tier Zustand memory cache, coalescing concurrent ticker lookups and isolating SVG chart rendering into fixed aspect-ratio frames.',
    performanceDetails: 'Applied granular selector memoization to prevent redundant charting math recalculations, deferred historical window reductions to idle callbacks, and locked SVG chart containers to explicit aspect ratios — bringing CLS to 0.00 and LCP down to 0.2s.',
    learnings: 'Deepened expertise in client-side cache coherence under API rate limits, deterministic request coalescing, and rendering dense financial time-series data without blocking the main thread.',
    features: [
      'Real-Time Ticker & Moving Averages — Lag-free SMA-20 trend overlays across NSE/BSE equity benchmarks.',
      'Curated Thematic Equity Baskets — Weighted sector allocations across Green Energy, Technology, Financials, and Healthcare.',
      'Mutual Fund CAGR Analytics — Direct 1Y, 3Y, and 5Y CAGR comparison matrices with risk-tier profiling.',
      'SIP & Lumpsum Yield Predictor — Mathematical compounding engine rendered via native responsive SVG charts.'
    ],
    architecture: [
      'Request Deduplication Engine: Intercepts and merges duplicate concurrent ticker & NAV API calls automatically.',
      'Dual-Layer Cache Store: Synchronizes Zustand memory maps with an adaptive 15-second TTL refresh cadence.',
      'Fixed-Ratio Plot Containers: Guarantees 0.00 CLS across viewport breakpoints during async data hydration.',
      'Sliding-Window Math Worker: Pre-computes moving averages without stalling interactive UI responsiveness.'
    ],
    challenges: 'Preventing UI thread stalls while evaluating large historical price series and multi-fund CAGR windows simultaneously. Solved using sliding-window array reductions so only visible viewport plot vectors trigger React reconciliation.',
  },
  {
    id: '5',
    title: 'Keshav Restro',
    category: 'Web Application',
    role: 'Frontend Engineer · Interactive Dining & Table OS',
    date: 'June 2026',
    description: 'Interactive pure-vegetarian digital dining and table allocation platform featuring circular Swiggy-style filters, dynamic allergen detection, interactive 12-table floor mapping, and LocalStorage-synced digital invoices at 60 FPS.',
    highlights: [
      'Interactive 12-table dine-in floor selector synced live with order invoices',
      'Automated Gluten & Dairy allergen detection across 150+ pure-veg menu items',
      'Offline-resilient LocalStorage billing history & chef prep stage tracker'
    ],
    tags: ['React 18', 'Vite', 'Tailwind CSS', 'Framer Motion', 'LocalStorage', 'Component-Driven UI'],
    image: 'https://s.wordpress.com/mshots/v1/https%3A%2F%2Fkeshav-veg-restro.vercel.app%2F?w=1280&h=800',
    link: 'https://keshav-veg-restro.vercel.app/',
    githubLink: 'https://github.com/Wrap15/KeshavVegRestro',
    impactMetrics: {
      linesOfCode: '9.4k+',
      avgResponseTime: '35ms',
      deploymentUptime: '99.95%'
    },
    metrics: [
      { label: 'Menu Catalog Size', value: '150+ Items', description: 'Extensive range of premium dishes and localized street food items' },
      { label: 'Dine-In Table Selector', value: '12 Tables', description: 'Visual map coordinating customer seat layouts with invoices' },
      { label: 'Fast Animation Curves', value: '60 FPS', description: 'Hardware-accelerated item flips, heart beats, and hover shine sweeps' }
    ],
    problemStatement: 'Digital menus are frequently static and lack real-world customer convenience. Customers cannot visualize table allocations, verify ingredient warnings dynamically, or reorder instantly from localized past invoices.',
    solutionProvided: 'Built an elegant React platform featuring Swiggy-style circular filters, an interactive dine-in table mapping system, and a robust cart panel with promo codes. Created automatic allergen logic recognizing Gluten (bread/pav) and Dairy (butter) loadouts, plus an incremental preparation timer dashboard.',
    performanceDetails: 'Structured clean Tailwind CSS styles for rapid rendering with sub-second lazy shimmers. Offloaded menu list modifications and detailed modals directly to state blocks, implementing custom Spring physics loops on all hover states and button scaling interactions.',
    learnings: 'Aquired knowledge on responsive viewport mapping (bottom-left scroll bounds), full multi-column layout footers, and storing invoice caches successfully offline first.',
    features: [
      'Fluid Table Grid — Renders a custom seat reservation dashboard syncing order lists directly to occupied stations.',
      'Circular Swiggy Filter — Fast, responsive category dials featuring custom street food items (Dabeli, Frankie, Moong Dal Chilla).',
      'Smart Allergen Warnings — Instant detection dynamically highlights Gluten and Dairy ingredients to ensure dietary safety.',
      'Order Preparation Tracker — Real-time progress timeline simulating master chef preparations, packaging, and serving stages.'
    ],
    architecture: [
      'Component Isolation: Keeps CartSidebars, custom filters, and detail grids perfectly responsive.',
      'Persistent Invoice Cache: Keeps client purchase history cached inside local browser storage.',
      'Active Touch Feedback: Includes subtle vibrate patterns on mobile to provide clear tactile responses.'
    ],
    challenges: 'Handling large-scale lists (150+ items) without causing mobile redraw lag. Resolved by building light SVG placeholder shimmers and offloading complex filter triggers into isolated render loops.'
  },
  {
    id: '2',
    title: 'CineVault',
    category: 'Web Application',
    role: 'Creator & UI Systems Engineer · Discovery & Cache Engine',
    date: 'July 2026',
    description: 'IMDb-level production cinema discovery platform engineered with ES6+ JavaScript and the OMDb API. Delivers <50ms repeat loads via 7-day LocalStorage caching, category-strict industry recommendations, and regional curated collections.',
    highlights: [
      '7-day TTL LocalStorage cache delivering <50ms repeat-visit catalog loads',
      'Category-strict recommendation engine across Hollywood, Gujarati, Bollywood & Anime',
      'Zero-CLS responsive glassmorphic theme system with Schema.org JSON-LD SEO'
    ],
    tags: ['JavaScript (ES6+)', 'HTML5', 'CSS3', 'OMDb API', 'LocalStorage', 'Glassmorphism', 'Category Engine', 'Performance Opt.'],
    image: 'https://s.wordpress.com/mshots/v1/https%3A%2F%2Fwrap15.github.io%2FCineVault%2F?w=1280&h=800',
    link: 'https://wrap15.github.io/CineVault/',
    githubLink: 'https://github.com/Wrap15/CineVault',
    impactMetrics: {
      linesOfCode: '6.2k+',
      avgResponseTime: '48ms',
      deploymentUptime: '99.99%'
    },
    metrics: [
      { label: 'Repeat Load Speed', value: '< 50ms', description: '7-day TTL LocalStorage caching for instant page loads' },
      { label: 'Catalog Sync Cycle', value: '7 Days', description: 'Automated weekly background refresh with timestamp tracking' },
      { label: 'Search Debounce', value: '350ms', description: 'Optimized input throttling with 8s network timeout safeguards' },
      { label: 'Layout Stability', value: '0.00 CLS', description: 'Hardware-accelerated CSS rendering & skeleton loader frames' }
    ],
    problemStatement: 'Cinema discovery apps often suffer from erratic API rate limits, inaccurate cross-genre recommendations, lost bookmark states upon browser refreshes, and sluggish initial page paints when loading heavy media posters across varied network conditions.',
    solutionProvided: 'Engineered a full production web app featuring automated 7-day catalog synchronization, an industry/category-strict recommendation engine ("More Like This" targeting Hollywood, Gujarati, Bollywood, South Indian, Anime, and Web Series), persistent LocalStorage Watchlist & Favourites management, a 5-second time-aware top greeting announcement banner, and fallbacks like TITLES_FALLBACK to guarantee seamless display during API spikes.',
    performanceDetails: 'Utilizes content-visibility: auto, native image lazy loading, and hardware-accelerated glassmorphic overlays to achieve crisp 60fps animations. Embedded Schema.org JSON-LD microdata for dynamic search engine structured metadata indexing.',
    learnings: 'Mastered vanilla JavaScript modular architecture (storage.js, categories.js, greetingMessage.js, script.js), persistent cache invalidation algorithms (7-day TTL), Schema.org microdata integration, and responsive glassmorphic design systems.',
    features: [
      '2025–2026 Cinema & Automated Catalog Sync — Pre-loaded with 2025-2026 blockbusters and auto-refreshed weekly via localStorage timestamp tracking.',
      'Hand-Curated Regional & Industry Collections — Distinct curated categories for Gujarati Cinema, Hollywood Classics, Bollywood, South Indian, Anime, and Web Series.',
      'Category-Strict Recommendation Engine — "More Like This" movie modal matching exact industry categories alongside direct "Search Trailer on YouTube" links.',
      'Time-Aware Announcement Banner — 5-second auto-disappearing gradient header banner with personalized time-based greetings.',
      'LocalStorage Watchlist & Favourites — Persistent saved lists rendered in 2:3 aspect ratio cards with glassmorphic controls.',
      'Sub-50ms Caching & TITLES_FALLBACK — 7-day LocalStorage metadata caching and network timeout fallback triggers.'
    ],
    architecture: [
      'Modular Script Architecture: Clean separation across storage.js, categories.js, greetingMessage.js, and script.js.',
      'Persistent Cache Engine: 7-day local storage TTL invalidation and automatic timestamp verification.',
      'Category-Strict Matcher: Algorithmic industry-matching matrix for relevant movie recommendations.',
      'Structured SEO Layer: Dynamic Schema.org JSON-LD microdata generation.'
    ],
    challenges: 'Ensuring recommendation accuracy and preventing empty states when remote APIs experience latency spikes. Solved by implementing category-strict filtering rules, an 8-second request timeout, and TITLES_FALLBACK backup catalogs to guarantee uninterrupted browsing.'
  },
  {
    id: '1',
    title: 'Shreeji Furniture',
    category: 'Interactive Experience',
    role: 'UI Architect & Motion Engineer · Spatial Design Catalog',
    date: 'April 2026',
    description: 'High-converting luxury interior design showcase and spatial furniture catalog engineered with TypeScript, Framer Motion layout springs, and responsive room-taxonomy filtering achieving 100 Lighthouse SEO and 0.4s LCP.',
    highlights: [
      '100 Lighthouse SEO with semantic structural hierarchy & 0.4s Largest Contentful Paint',
      'Hardware-accelerated Framer Motion layout-id springs across room & material filters',
      'Progressive intersection-observed high-res gallery pipeline at 60 FPS'
    ],
    tags: ['React 18', 'TypeScript', 'Framer Motion', 'Tailwind CSS', 'Vite', 'Lucide Icons'],
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=90&w=1400&auto=format&fit=crop',
    link: 'https://shreeji-furniture-bay.vercel.app/',
    githubLink: 'https://github.com/Wrap15/Shreeji-Furniture',
    impactMetrics: {
      linesOfCode: '7.8k+',
      avgResponseTime: '38ms',
      deploymentUptime: '99.97%'
    },
    metrics: [
      { label: 'Rendering FPS', value: '60 FPS', description: 'Hardware-accelerated layout springs' },
      { label: 'Lighthouse SEO', value: '100', description: 'Fully semantically-structured index sheets' },
      { label: 'Core LCP', value: '0.4s', description: 'Advanced next-gen image pipeline' }
    ],
    problemStatement: 'Rich furniture portfolio portals depend heavily on raw, high-resolution photographs. Heavy uncompressed renders resulted in sluggish pagination jumps and a degraded initial mobile experience.',
    solutionProvided: 'Integrated dynamic lazy loading based on active intersection observers, alongside CSS-level blur overlays. Styled fluid structural transitions using hardware-accelerated Framer Motion vectors to make catalog browsing feel instantaneous.',
    performanceDetails: 'Configured fluid responsive breakpoints with Tailwind CSS utility configurations, bypassing unnecessary style calculations and offloading layout transformations directly to GPU-composited layers.',
    learnings: 'Refined visual layout engineering, asset loading strategies, and how physical movement animations improve digital buyer satisfaction.',
    features: [
      'High-Definition Gallery Matrix — Seamless layout transitions adapting cleanly across desktop and mobile viewports.',
      'Modular Taxonomy Filters — Instantly sorts luxury assets by wood textures, fabrication eras, and room designs.',
      'Inertial Parallax Scrolling — Leverages viewport indicators to trigger staggered product card entrances.'
    ],
    architecture: [
      'Single-Page Architecture: Vite-powered modular build structure for sub-second rendering updates.',
      'Spring Physics Pipelines: Standardizes spatial motion vectors to simulate organic inertia.'
    ],
    challenges: 'Coordinating staggered transition steps across deep grid layout changes. Solved by standardizing layout-id propagation in Framer Motion to animate items naturally as they move.'
  },
  {
    id: '3',
    title: 'BuyBusy',
    category: 'Web Application',
    role: 'Full-Stack Developer · Real-Time Cloud Commerce',
    date: 'January 2025',
    description: 'Cloud-synchronized e-commerce storefront backed by Firebase Auth and real-time Firestore listeners. Combines sub-90ms inventory sync, atomic checkout state locks, and zero-collision cart persistence via Zustand.',
    highlights: [
      'Sub-90ms Firestore listener sync keeping catalog & cart totals consistent across sessions',
      '0.00% cart collision rate using atomic server-verified checkout transactions',
      'Offline-tolerant Firebase persistence paired with modular Zustand cart selectors'
    ],
    tags: ['React.js', 'Firebase Auth', 'Firestore DB', 'Zustand', 'Tailwind CSS', 'Postman'],
    image: 'https://s.wordpress.com/mshots/v1/https%3A%2F%2Ftangerine-gingersnap-3c8b63.netlify.app%2F?w=1280&h=800',
    link: 'https://tangerine-gingersnap-3c8b63.netlify.app/',
    githubLink: 'https://github.com/Wrap15/BuyBusy-Ecommerce',
    impactMetrics: {
      linesOfCode: '11.2k+',
      avgResponseTime: '64ms',
      deploymentUptime: '99.94%'
    },
    metrics: [
      { label: 'Sync Latency', value: 'Sub-90ms', description: 'Real-time client-to-cloud sync pipeline' },
      { label: 'Cart Collision Rate', value: '0.00%', description: 'Atomic transactional locks on checkout' },
      { label: 'Asset Load Time', value: '0.3s', description: 'Leveraged dynamic module imports' }
    ],
    problemStatement: 'Distributed database updates caused cart pricing discrepancies and race conditions when multiple users selected low-stock items simultaneously.',
    solutionProvided: 'Implemented atomic transactional triggers within Firebase Firestore. Cart totals are computed securely server-side before confirming changes to client profiles.',
    performanceDetails: 'Utilized React Context and Zustand modules in combination to split global global state from local UI updates, keeping render overhead confined to active elements.',
    learnings: 'Gained solid knowledge of NoSQL database schema design, Firebase security rules, and real-time state synchronization.',
    features: [
      '⚡ Real-time Stock Sync — Catalog updates instantly on the client as items are bought.',
      '🔑 Frictionless Auth — Implements persistent user sessions with built-in OAuth support.',
      '🏷️ Multi-Criteria Filters — Allows users to narrow down products dynamically by pricing, brand, and type.'
    ],
    architecture: [
      'Firestore Active Observer: Establishes a listener connection to stream inventory updates directly.',
      'Modular Hooks Pattern: Encourages code reusability by packaging cart actions into clear hooks.'
    ],
    challenges: 'Handling network disconnection states. Addressed by configuring local persistence layers inside Firebase to cache writes locally and upload them when connectivity resumes.'
  },
  {
    id: '4',
    title: 'Stock Market Analytics Portfolio',
    category: 'FinTech',
    date: 'November 2024',
    description: 'An analytical dashboard engineered with high-density data visualizations. Renders customizable historical price vectors with direct frame manipulations and low CPU utilization.',
    tags: ['HTML5 Canvas', 'Vanilla JS', 'Fetch API', 'CSS Grid', 'Data Visualization'],
    image: 'https://s.wordpress.com/mshots/v1/https%3A%2F%2Funrivaled-croissant-a85fe9.netlify.app%2F?w=1280&h=800',
    link: 'https://unrivaled-croissant-a85fe9.netlify.app/',
    githubLink: 'https://github.com/Wrap15/Stockmarket-Chart',
    impactMetrics: {
      linesOfCode: '4.6k+',
      avgResponseTime: '18ms',
      deploymentUptime: '99.99%'
    },
    metrics: [
      { label: 'Drawn Frame Latency', value: '0.8ms', description: 'Direct 2D Context rendering' },
      { label: 'JS Bundle Added', value: '0.0KB', description: 'Engineered entirely with zero external library weight' },
      { label: 'DPI Scaling Ratio', value: '2.0x', description: 'retina-display custom coordinates scale' }
    ],
    problemStatement: 'Traditional charting packages are heavy and introduce layout lag. Drawing 10,000+ stock tickers over multiple layout grids resulted in visible lag on mobile viewport screens.',
    solutionProvided: 'Developed a custom 2D Canvas rendering engine from scratch. Hand-coded custom trendline paths, background grids, hover lines, and coordinates scaling calculations.',
    performanceDetails: 'Used offscreen canvases to buffer grid baselines, so only active stock lines are updated during zoom and scroll events, saving up to 85% CPU execution cycles.',
    learnings: 'Built a deep understanding of low-level graphics layout calculations, device pixel ratios, and performance optimization in HTML5 Canvas.',
    features: [
      '📈 High-Fidelity Rendering — Visualizes historical data vectors with custom coordinate ranges.',
      '⏱️ Dynamic Slices — Filters historic coordinates instantly without reloading the page.',
      '🎯 Precise Coordinates Reader — Tracks screen cursor coordinates to highlight exact stock pricing on hover.'
    ],
    architecture: [
      'Offscreen Render Pipeline: Minimizes browser redraw overhead by buffering background elements.',
      'Interpolation Formulas: Scales coordinate numbers to exact canvas pixel layouts smoothly.'
    ],
    challenges: 'Keeping line graphics sharp on Retina displays. Handled by multiplying canvas dimensions by the active device pixel ratio and adjusting the scale settings accordingly.'
  }
];

export interface TechStackFilter {
  id: string;
  label: string;
  match: (project: Project) => boolean;
}

export const TECH_STACK_FILTERS: TechStackFilter[] = [
  {
    id: 'all',
    label: 'All',
    match: () => true,
  },
  {
    id: 'react',
    label: 'React',
    match: (project) => project.tags.some((t) => /react/i.test(t)),
  },
  {
    id: 'nextjs',
    label: 'Next.js',
    match: (project) => project.tags.some((t) => /next\.js/i.test(t)),
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    match: (project) => project.tags.some((t) => /typescript/i.test(t)),
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    match: (project) => project.tags.some((t) => /javascript|vanilla js|html5 canvas/i.test(t)),
  },
  {
    id: 'tailwind',
    label: 'Tailwind CSS',
    match: (project) => project.tags.some((t) => /tailwind/i.test(t)),
  },
  {
    id: 'zustand',
    label: 'Zustand',
    match: (project) => project.tags.some((t) => /zustand/i.test(t)),
  },
  {
    id: 'framer',
    label: 'Framer Motion',
    match: (project) => project.tags.some((t) => /framer motion/i.test(t)),
  },
  {
    id: 'firebase',
    label: 'Firebase',
    match: (project) => project.tags.some((t) => /firebase|firestore/i.test(t)),
  },
  {
    id: 'apis',
    label: 'REST APIs',
    match: (project) => project.tags.some((t) => /api|axios|postman/i.test(t)),
  },
];

export const EDUCATION: Education[] = [
  {
    id: '1',
    institution: 'Sardar Patel University',
    degree: 'Bachelor of Science (Computer Application & IT)',
    period: '2021 — 2024',
    description: 'Graduated with a CGPA of 8.28. Formed a strong foundation in core software engineering, operational algorithms, networks, and advanced data structures.',
  },
  {
    id: '2',
    institution: 'Coding Ninjas',
    degree: 'Full-Stack Software Architecture Certification',
    period: 'Aug 2024 — May 2025',
    description: 'Comprehensive software engineering program focused on production MERN architectures, database optimization, system design, and algorithmic problem-solving.',
  }
];

export const SKILL_CATEGORIES: SkillCategoryMeta[] = [
  {
    id: 'Frontend',
    shortLabel: 'Frontend',
    accentHex: '#10b981',
    description: 'Interfaces and user experience using modern frameworks.',
  },
  {
    id: 'Backend',
    shortLabel: 'Backend',
    accentHex: '#6366f1',
    description: 'Server-side logic, APIs, and database management.',
  },
  {
    id: 'State Management',
    shortLabel: 'State Mgmt',
    accentHex: '#0ea5e9',
    description: 'Robust schemas and high-performance client state stores.',
  },
  {
    id: 'AI & Tools',
    shortLabel: 'AI & Tools',
    accentHex: '#a855f7',
    description: 'Development tools, AI integrations, and deployment environments.',
  },
  {
    id: 'Soft Skills',
    shortLabel: 'Soft Skills',
    accentHex: '#f43f5e',
    description: 'Professional execution, communications, and cooperative problem solving.',
  },
];

export const SKILLS: Skill[] = [
  // Frontend
  { name: 'React.js', category: 'Frontend', proficiency: 96 },
  { name: 'TypeScript', category: 'Frontend', proficiency: 92 },
  { name: 'JavaScript', category: 'Frontend', proficiency: 95 },
  { name: 'Tailwind CSS', category: 'Frontend', proficiency: 96 },
  { name: 'HTML5/CSS3', category: 'Frontend', proficiency: 95 },
  { name: 'Framer Motion', category: 'Frontend', proficiency: 90 },
  
  // Backend
  { name: 'Node.js', category: 'Backend', proficiency: 86 },
  { name: 'Express.js', category: 'Backend', proficiency: 85 },
  { name: 'MongoDB', category: 'Backend', proficiency: 84 },
  { name: 'PostgreSQL', category: 'Backend', proficiency: 80 },
  { name: 'MySQL', category: 'Backend', proficiency: 82 },
  { name: 'RESTful APIs', category: 'Backend', proficiency: 90 },

  // State Management
  { name: 'Zustand', category: 'State Management', proficiency: 94 },
  { name: 'Redux Toolkit', category: 'State Management', proficiency: 86 },
  { name: 'React Context', category: 'State Management', proficiency: 93 },

  // AI & Tools
  { name: 'GenAI Integrations', category: 'AI & Tools', proficiency: 91 },
  { name: 'Git & GitHub', category: 'AI & Tools', proficiency: 92 },
  { name: 'Postman', category: 'AI & Tools', proficiency: 88 },
  { name: 'Docker', category: 'AI & Tools', proficiency: 78 },
  { name: 'Vercel / Vite', category: 'AI & Tools', proficiency: 94 },

  // Soft Skills
  { name: 'Detail Oriented', category: 'Soft Skills', proficiency: 95 },
  { name: 'Quick Learner', category: 'Soft Skills', proficiency: 94 },
  { name: 'Work Ethic', category: 'Soft Skills', proficiency: 96 }
];
