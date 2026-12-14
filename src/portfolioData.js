
/* =========================================================
   SAMRIDDHI CHANDRA — PORTFOLIO DATA
   AI Engineer | Full Stack Developer | Product Builder
========================================================= */

/* ---------- CITY ---------- */

export const CITY = {
  name: 'Pune',
  abbr: 'IST',
}

/* ---------- PROFILE ---------- */

export const PROFILE = {
  name: 'Samriddhi Chandra',

  title: 'Software Engineer | React.js, TypeScript, REST APIs, AI-assisted features | Python, FastAPI',

  about: [
    'Software engineer with a B.Tech in AI & Data Science (2026, 9.75 CGPA), experienced building React.js and TypeScript interfaces and Python/FastAPI backend services. Open to in-person opportunities in Bengaluru.',

    'Built real-time interfaces consuming backend APIs, improved rendering performance, and developed AI-assisted features including structured-output generation with fallback templates, RAG retrieval, and multi-turn LLM flows. I test prompt-injection and malformed inputs and write unit, functional, and API contract tests in GitHub Actions CI/CD.',

    'Experienced tracing production WhatsApp, RCS, and SMS issues to root causes, and working with remote stakeholders to turn ambiguous goals into product blueprints with testable acceptance criteria.',
  ],

  facts: [
    'B.Tech AI & Data Science, 2026 | CGPA 9.75/10',
    'Open to Bengaluru (in-person)',
    '+91 8542965835',
    'React.js, TypeScript, Python & FastAPI',
  ],
}

/* ---------- PROJECT FILTERS ---------- */

export const PROJECT_FILTERS = [
  'All',
  'AI',
  'Computer Vision',
  '3D Web',
  'Full Stack',
]

/* ---------- PROJECTS ---------- */

export const PROJECTS = [
  { id: 'eventflow', cat: 'Full Stack', title: 'EventFlow', blurb: 'Full-stack event booking platform with race-condition-safe seat reservations, backed by FastAPI and PostgreSQL with a React interface and 3D Three.js integration.', tags: ['FastAPI', 'PostgreSQL', 'React', 'Three.js', 'Reservations'], status: 'Built', github: 'https://github.com/samriddhichandra' },
  { id: 'drive-3d-last-light-run', cat: 'Computer Vision', title: 'Drive 3D: Last Light Run', blurb: 'Webcam hand-gesture-controlled 3D synthwave driving game using OpenCV, MediaPipe, FastAPI WebSockets, and React Three Fiber.', tags: ['OpenCV', 'MediaPipe', 'FastAPI', 'WebSockets', 'React Three Fiber'], status: 'Built', github: 'https://github.com/samriddhichandra' },
  { id: 'hivemind-os', cat: 'AI', title: 'HiveMind OS', blurb: 'Resilient multi-agent AI control plane featuring chaos injection, circuit breakers, and live WebSocket observability.', tags: ['Python', 'Multi-agent AI', 'WebSockets', 'Circuit breakers', 'Observability'], status: 'Built', github: 'https://github.com/samriddhichandra' },
  { id: 'deep-packet-inspection', cat: 'Full Stack', title: 'Deep Packet Inspection', blurb: 'Multithreaded C++17 network packet analyzer and TLS SNI classifier.', tags: ['C++17', 'Networking', 'TLS', 'Multithreading'], status: 'Built', github: 'https://github.com/samriddhichandra/Deep-Packet-Inspection-System' },
  { id: 'skillsync-doc-agent', cat: 'AI', title: 'SkillSync AI & Doc Agent', blurb: 'Two-stage Llama 3.3 resume-to-job matcher and fault-tolerant autonomous DOCX generator.', tags: ['Llama 3.3', 'Python', 'LLMs', 'DOCX', 'Agents'], status: 'Built', github: 'https://github.com/samriddhichandra' },
]
/* ---------- SKILLS ---------- */

export const SKILLS = [
  { group: 'Front-End & Web', items: ['React.js', 'TypeScript', 'Component-Based UI', 'Real-Time UI (WebSockets)', 'Rendering Performance', 'REST APIs', 'Webhooks', 'Input Validation & Error-State Handling'] },
  { group: 'AI Features & LLM Agents', items: ['Prompt Design & Iteration', 'Structured Outputs (Pydantic)', 'Content Generation Templates', 'Tool & Function Calling', 'Multi-Turn Flows', 'Intent Routing', 'RAG (ChromaDB)', 'LangGraph', 'LangChain', 'Ollama (Llama 3)', 'ChatGPT', 'Claude'] },
  { group: 'Testing & Reliability', items: ['Unit Testing', 'Functional Testing', 'API Contract Testing (Pytest)', 'Regression & Edge-Case Testing', 'Prompt Injection Testing', 'Fallback & Retry Design', 'Log & Failure Analysis'] },
  { group: 'Backend & DevOps', items: ['Python', 'FastAPI', 'asyncio', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'Git', 'GitHub Actions (CI/CD)', 'Azure AI'] },
  { group: 'Product & Communication', items: ['Requirements Gathering', 'Acceptance Criteria', 'Code Reviews', 'Cross-Team Communication', 'Remote Stakeholder Communication'] },
]

/* ---------- EXPERIENCE ---------- */

export const EXPERIENCE = [
  {
    org: 'GetAce Innovations Private Limited',
    role: 'Software Engineer Intern (Backend & Messaging Systems)',
    period: 'Aug 2026–Present',
    location: 'Gurugram, India / Remote',
    points: ['Build and validate campaign template engines and Python/FastAPI services for WhatsApp, RCS, and SMS workflows using Pydantic schemas and delivery-state tracking.', 'Trace asynchronous webhook state transitions, delivery logs, and JSON payload mismatches across PostgreSQL, Redis, and MongoDB; ship root-cause fixes for live issues.'],
  },
  {
    org: 'TrulyAbled (Kudrat Foundation)',
    role: 'Freelance Product Design Consultant',
    period: 'Aug 2026',
    location: 'Remote',
    points: ['Worked with stakeholders to turn ambiguous product goals into a 22-section technical and product blueprint covering V1 journeys, AI search workflows, API contracts, edge cases, and acceptance criteria.'],
  },
  {
    org: 'ERIC Robotics (Premier Seals Pvt. Ltd.)',
    role: 'Full-Stack & Product UX Engineer Intern',
    period: 'Sep 2025–May 2026',
    location: 'Pune, India',
    points: ['Built 6+ control and telemetry interfaces with React.js, TypeScript, WebSockets, and backend APIs, improving operator responsiveness by approximately 25% and reducing UI rendering overhead by approximately 35%.', 'Redesigned onboarding with step-by-step state flows, input validation, and network-drop recovery, cutting onboarding effort by approximately 40%.'],
  },
  {
    org: 'Zest India IT Services',
    role: 'Software Engineer Trainee',
    period: 'Mar 2025–Jun 2025',
    location: 'Pune, India',
    points: ['Built automated API contract, functional, and edge-case regression suites with Python and Pytest in GitHub Actions CI/CD to catch breaking schemas and boundary failures before staging.'],
  },
]
/* ---------- CURRENT JOURNEY ---------- */

export const JOURNEY = [

  'Building COCO — exploring accessible AI companions, voice interaction and phone-to-desktop communication.',

  'Developing AccessPath — exploring accessibility discovery, verified venue data and inclusive product design.',

  'Taking Fire Safety Lab further with immersive procedural 3D environments and interactive learning.',

  'Exploring AI agents, RAG architectures, computer vision and real-world intelligent systems.',

  'Continuously growing as an engineer who can move between product thinking, frontend experiences and backend architecture.',

]

/* ---------- SELECTED DEMOS ---------- */

export const DEMOS = [

  {
    title: 'Fire Safety Lab',
    note: 'Interactive fire-safety training with a procedural 3D environment.',
    status: 'Live',
    url: 'https://firesafetylabreact.vercel.app/',
  },

  {
    title: 'COCO',
    note: 'An Android-phone-powered AI desktop companion.',
    status: 'In progress',
  },

  {
    title: 'AccessPath',
    note: 'Accessibility discovery and venue verification platform.',
    status: 'In progress',
  },

  {
    title: 'NEON DRIVE',
    note: 'Real-time hand-gesture-controlled driving experience.',
    status: 'Built',
    url: 'https://github.com/samriddhichandra/gesture-drive-3d',
  },

  {
    title: 'Robotics Monitoring Dashboards',
    note: 'Real-time telemetry and control interfaces at Eric Robotics.',
    status: 'Shipped at work',
  },

]

/* ---------- RESUME ---------- */

export const RESUME = {
  name: PROFILE.name,
  title: 'SOFTWARE ENGINEER | REACT.JS • TYPESCRIPT • REST APIs • AI-ASSISTED FEATURES • PYTHON • FASTAPI',
  contact: ['Open to Bengaluru (In-Person)', '+91 8542965835', 'samriddhichandra.work@gmail.com'],
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/samriddhi-chandra-b25a732bb/' },
    { label: 'GitHub', url: 'https://github.com/samriddhichandra' },
    { label: 'Portfolio', url: 'https://portfolio-updated-plum-phi.vercel.app/' },
  ],
  summary: 'Software engineer (B.Tech in AI & Data Science, 2026, 9.75 CGPA) with hands-on React.js/TypeScript front-end and Python/FastAPI backend experience. Built real-time interfaces that consume backend APIs, reduced UI rendering overhead, and developed AI-assisted features: structured-output content generation with fallback templates, RAG retrieval, and multi-turn LLM flows with prompt-injection and malformed-input testing. Write unit, functional, and API contract tests in GitHub Actions CI/CD, and shipped root-cause fixes on live WhatsApp/RCS/SMS systems. Experienced working with stakeholders in remote teams, turning ambiguous goals into a 22-section product blueprint with acceptance criteria.',
  education: 'Dr. D. Y. Patil School of Science and Technology | B.Tech, Artificial Intelligence and Data Science | 2022–2026 | Pune, India | CGPA: 9.75/10.0',
  certifications: ['Microsoft Certified: Azure AI Fundamentals', 'IBM Data Science Professional Certificate', 'Machine Learning (Infosys Springboard)'],
  languages: ['English (Fluent)', 'Hindi (Native)'],
  projects: [
    { title: 'Enterprise Agent Platform — Multi-Agent Intent Routing, RAG & Guardrails', stack: 'Python, FastAPI, LangGraph, ChromaDB, PostgreSQL, Pytest', points: ['LangGraph planner routes each message to a ChromaDB RAG knowledge agent, tool agent, or direct-response agent across multi-turn conversations.', 'Sandboxed calculator and read-only SQL tools use strict table allowlisting; PostgreSQL stores conversation history.', 'Prompt-injection and malformed-input safeguards; 18 Pytest evaluation suites cover routing, retrieval, and guardrails.'], url: 'https://github.com/samriddhichandra' },
    { title: 'HiveMind OS — Multi-Agent Workflow Simulator with Fallbacks', stack: 'Python, FastAPI, asyncio, WebSockets, Ollama (Llama 3), React, TypeScript', points: ['FastAPI/WebSocket execution engine streams Llama 3 orchestrator and worker-agent events to a React/TypeScript front end.', 'Redis cache and vector lookups support workers; a reviewer loop refines outputs.', 'Circuit breaker trips after two failures, waits 15 seconds, then half-opens; deterministic timeout fallbacks and exponential backoff handle failures.'], url: 'https://github.com/samriddhichandra' },
    { title: 'Autonomous Document Agent — AI Content Generation with Structured Outputs', stack: 'Python, FastAPI, Pydantic, python-docx', points: ['Validates a natural-language request, generates a structured outline, writes sections independently, then exports a formatted DOCX.', 'Strict Pydantic schemas validate every stage; exponential backoff with jitter and deterministic offline templates keep document generation available.'], url: 'https://github.com/samriddhichandra' },
    { title: '3D Drive — Real-Time Streaming & Rendering', stack: 'Python, FastAPI WebSockets, OpenCV, MediaPipe, Three.js, TypeScript', points: ['OpenCV and MediaPipe extract continuous camera input vectors; FastAPI WebSockets stream state updates in under a second.', 'The Three.js/TypeScript client renders the 3D scene deterministically at 60 FPS.'], url: 'https://github.com/samriddhichandra' },
  ],
}
/* ---------- INTERACTION / TOASTS ---------- */

export const TOAST_LINES = [
  'Woof! That was a good pat.',
  'Happy wiggles!',
  'Tail going a mile a minute.',
  'Boop. Maximum fluff.',
  'She wants more pats.',
]

/* ---------- TIME OF DAY ---------- */

export const nowHours = () => {
  const d = new Date()
  return d.getHours() + d.getMinutes() / 60
}

export const fmtTime = (t) => {
  const total = Math.round(((t % 24) + 24) % 24 * 60) % 1440
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

// What she is doing at a given hour: 'code' | 'relax' | 'sleep'

export const activityAt = (t) => {
  const h = ((t % 24) + 24) % 24
  if (h < 7 || h >= 23) return 'sleep'
  if (h < 9 || h >= 18) return 'relax'
  return 'code'
}

export const ACTIVITY_LABEL = {
  code: 'building something interesting',
  relax: 'recharging on the sofa',
  sleep: 'resting',
}

export const phaseAt = (t) => {
  const h = ((t % 24) + 24) % 24
  if (h < 5 || h >= 21) return 'Night'
  if (h < 9) return 'Sunrise'
  if (h < 16) return 'Daytime'
  if (h < 19) return 'Golden hour'
  return 'Dusk'
}

/* ---------- LIGHTING KEYFRAMES ---------- */

// dark: 0 = daylight, 1 = full night
// Drives lamps, fairy lights and city glow.

export const LIGHT_KEYS = [
  { h: 0, amb: '#7d6aa6', ai: 0.5, sun: '#a99cff', si: 0.25, lamp: 1, dark: 1, top: '#1d1530', bot: '#4a2d5c' },
  { h: 5, amb: '#8a77b0', ai: 0.52, sun: '#b9a7ff', si: 0.28, lamp: 1, dark: 0.9, top: '#2c2147', bot: '#7a4f86' },
  { h: 6.5, amb: '#ffd0dc', ai: 0.65, sun: '#ffb7c5', si: 0.7, lamp: 0.55, dark: 0.35, top: '#cdb4f0', bot: '#ffc9b9' },
  { h: 9, amb: '#fff6ee', ai: 0.9, sun: '#fff8ee', si: 1.25, lamp: 0.1, dark: 0, top: '#bfe0ff', bot: '#fdeee8' },
  { h: 13, amb: '#fffaf6', ai: 0.95, sun: '#ffffff', si: 1.45, lamp: 0, dark: 0, top: '#a9d6ff', bot: '#eaf4ff' },
  { h: 17, amb: '#ffe0cf', ai: 0.8, sun: '#ffb98f', si: 1.25, lamp: 0.25, dark: 0.1, top: '#f7b6a0', bot: '#ffd8a8' },
  { h: 19, amb: '#e7aac8', ai: 0.6, sun: '#ff9fbd', si: 0.7, lamp: 0.7, dark: 0.55, top: '#8f6fb8', bot: '#ff9fb5' },
  { h: 21, amb: '#a58bc4', ai: 0.5, sun: '#c3a9ff', si: 0.3, lamp: 1, dark: 0.9, top: '#2e2150', bot: '#8a5a8f' },
  { h: 24, amb: '#7d6aa6', ai: 0.5, sun: '#a99cff', si: 0.25, lamp: 1, dark: 1, top: '#1d1530', bot: '#4a2d5c' },
]
