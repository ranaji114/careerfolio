// ═══════════════════════════════════════════════════════════════════════════
// CAREERFOLIO TEMPLATE GALLERY — 23 distinct multi-page website designs.
//
// Every template is a complete website architecture, not a color tweak:
// `layoutType` selects a bespoke multi-page layout component in
// `src/templates/`. All layouts consume the same token set (bg, ink, card,
// accent, muted, border, fonts) so the builder stays template-agnostic.
// ═══════════════════════════════════════════════════════════════════════════

const F = {
  dmSans: "'DM Sans', sans-serif",
  dmMono: "'DM Mono', monospace",
  fraunces: "'Fraunces', serif",
  spaceGrotesk: "'Space Grotesk', sans-serif",
  jetbrains: "'JetBrains Mono', monospace",
  playfair: "'Playfair Display', serif",
  inter: "'Inter', sans-serif",
  roboto: "'Roboto', sans-serif",
  nunito: "'Nunito', sans-serif",
  outfit: "'Outfit', sans-serif",
  sora: "'Sora', sans-serif",
  archivo: "'Archivo', sans-serif",
  syne: "'Syne', sans-serif",
  chakra: "'Chakra Petch', sans-serif",
  orbitron: "'Orbitron', sans-serif",
  plexMono: "'IBM Plex Mono', monospace",
  workSans: "'Work Sans', sans-serif",
  poppins: "'Poppins', sans-serif",
};

function colors(t) {
  return {
    bg: t.bg, ink: t.ink, card: t.card,
    accent: t.accent, accentContrast: t.accentContrast || t.bg,
    border: t.border,
  };
}

function fonts(heading, body, mono) {
  return { heading, body, mono: mono || body };
}

export const templates = [
  // ── 1. Glassmorphism — frosted glass over vivid gradient blobs ──────────
  {
    id: 'glass', name: 'Prism Glass', type: 'Glassmorphism', tone: 'Frosted, luminous, modern SaaS',
    layoutType: 'glass', premium: false, font: 'sans',
    bg: '#0e1220', ink: '#eef1fb', card: 'rgba(255,255,255,0.07)',
    accent: '#8b7cf8', muted: '#9aa3c0', border: 'rgba(255,255,255,0.16)',
    colors: colors({ bg: '#0e1220', ink: '#eef1fb', card: '#1a2036', accent: '#8b7cf8', accentContrast: '#0e1220', border: '#2a3150' }),
    fonts: fonts(F.spaceGrotesk, F.inter, F.jetbrains),
  },

  // ── 2. Bento Grid — Apple-style modular tile system ─────────────────────
  {
    id: 'bento', name: 'Bento Grid', type: 'Bento', tone: 'Modular, precise, Apple-style',
    layoutType: 'bento', premium: false, font: 'sans',
    bg: '#0b0d10', ink: '#f2f4f8', card: '#14171d',
    accent: '#6ee7ff', muted: '#8b93a5', border: '#222834',
    colors: colors({ bg: '#0b0d10', ink: '#f2f4f8', card: '#14171d', accent: '#6ee7ff', accentContrast: '#0b0d10', border: '#222834' }),
    fonts: fonts(F.spaceGrotesk, F.dmSans, F.dmMono),
  },

  // ── 3. Neo-Brutalism — bold borders, hard shadows, loud type ────────────
  {
    id: 'brutal', name: 'Neo Brutal', type: 'Brutalist', tone: 'Bold, loud, unforgettable',
    layoutType: 'brutal', premium: false, font: 'sans',
    bg: '#ffde59', ink: '#111111', card: '#ffffff',
    accent: '#ff5d73', muted: '#3d3d3d', border: '#111111',
    colors: colors({ bg: '#ffde59', ink: '#111111', card: '#ffffff', accent: '#ff5d73', accentContrast: '#ffffff', border: '#111111' }),
    fonts: fonts(F.archivo, F.archivo, F.archivo),
  },

  // ── 4. Aurora UI — animated gradient light over deep dark ───────────────
  {
    id: 'aurora', name: 'Aurora', type: 'Aurora', tone: 'Ethereal gradient lighting',
    layoutType: 'aurora', premium: false, font: 'sans',
    bg: '#05060f', ink: '#e9ecf8', card: 'rgba(255,255,255,0.05)',
    accent: '#7dfadb', muted: '#8e97b8', border: 'rgba(125,250,219,0.22)',
    colors: colors({ bg: '#05060f', ink: '#e9ecf8', card: '#101426', accent: '#7dfadb', accentContrast: '#05060f', border: '#1d2440' }),
    fonts: fonts(F.outfit, F.inter, F.jetbrains),
  },

  // ── 5. Minimalism — quiet, typographic, space to breathe ────────────────
  {
    id: 'minimal', name: 'Quiet Minimal', type: 'Minimalist', tone: 'Clean, calm, corporate-favourite',
    layoutType: 'minimal', premium: false, font: 'sans',
    bg: '#fbfbfa', ink: '#17181a', card: '#ffffff',
    accent: '#17181a', muted: '#71727a', border: '#e6e6e3',
    colors: colors({ bg: '#fbfbfa', ink: '#17181a', card: '#ffffff', accent: '#17181a', accentContrast: '#ffffff', border: '#e6e6e3' }),
    fonts: fonts(F.inter, F.inter, F.dmMono),
  },

  // ── 6. Dark Mode Design — developer-first near-black ────────────────────
  {
    id: 'darkmode', name: 'Midnight Dev', type: 'Dark Developer', tone: 'Code-first, focused, dark',
    layoutType: 'dark', premium: false, font: 'mono',
    bg: '#0a0c10', ink: '#d7dce6', card: '#11141b',
    accent: '#4ade80', muted: '#6b7484', border: '#1f2430',
    colors: colors({ bg: '#0a0c10', ink: '#d7dce6', card: '#11141b', accent: '#4ade80', accentContrast: '#0a0c10', border: '#1f2430' }),
    fonts: fonts(F.jetbrains, F.inter, F.jetbrains),
  },

  // ── 7. Material Design — elevation, app bar, FAB ────────────────────────
  {
    id: 'material', name: 'Material Pro', type: 'Material Design', tone: 'Professional, elevated, scalable',
    layoutType: 'material', premium: false, font: 'sans',
    bg: '#f5f5f7', ink: '#1c1b1f', card: '#ffffff',
    accent: '#6750a4', muted: '#5f5e66', border: '#e2e1e6',
    colors: colors({ bg: '#f5f5f7', ink: '#1c1b1f', card: '#ffffff', accent: '#6750a4', accentContrast: '#ffffff', border: '#e2e1e6' }),
    fonts: fonts(F.roboto, F.roboto, F.roboto),
  },

  // ── 8. Material You — expressive tonal surfaces, huge radii ─────────────
  {
    id: 'materialyou', name: 'Material You', type: 'Material You', tone: 'Expressive, tonal, Android-inspired',
    layoutType: 'm3', premium: true, font: 'sans',
    bg: '#e8f0eb', ink: '#191c1a', card: '#d7e5db',
    accent: '#006c4c', muted: '#404943', border: '#bfccc3',
    colors: colors({ bg: '#e8f0eb', ink: '#191c1a', card: '#d7e5db', accent: '#006c4c', accentContrast: '#ffffff', border: '#bfccc3' }),
    fonts: fonts(F.roboto, F.roboto, F.roboto),
  },

  // ── 9. Claymorphism — puffy pastel 3D clay shapes ───────────────────────
  {
    id: 'clay', name: 'Claymorphic', type: 'Claymorphism', tone: 'Soft, playful, creative',
    layoutType: 'clay', premium: true, font: 'rounded',
    bg: '#eef2ff', ink: '#2b2d42', card: '#ffffff',
    accent: '#7c83fd', muted: '#6d7093', border: '#dcdffc',
    colors: colors({ bg: '#eef2ff', ink: '#2b2d42', card: '#ffffff', accent: '#7c83fd', accentContrast: '#ffffff', border: '#dcdffc' }),
    fonts: fonts(F.nunito, F.nunito, F.dmMono),
  },

  // ── 10. Luxury UI — black & gold editorial for premium brands ───────────
  {
    id: 'luxury', name: 'Maison Luxe', type: 'Luxury', tone: 'Premium, gold, personal branding',
    layoutType: 'luxury', premium: true, font: 'serif',
    bg: '#0c0b09', ink: '#f3ecdd', card: '#161310',
    accent: '#c9a558', muted: '#8f8471', border: '#2b2620',
    colors: colors({ bg: '#0c0b09', ink: '#f3ecdd', card: '#161310', accent: '#c9a558', accentContrast: '#0c0b09', border: '#2b2620' }),
    fonts: fonts(F.playfair, F.workSans, F.plexMono),
  },

  // ── 11. 3D Design — perspective depth, layered planes ───────────────────
  {
    id: 'threedee', name: 'Dimension 3D', type: '3D Design', tone: 'Depth, perspective, impressive',
    layoutType: 'threeD', premium: true, font: 'sans',
    bg: '#101018', ink: '#f0f0fa', card: '#191926',
    accent: '#ff6b6b', muted: '#8f8fa8', border: '#26263a',
    colors: colors({ bg: '#101018', ink: '#f0f0fa', card: '#191926', accent: '#ff6b6b', accentContrast: '#101018', border: '#26263a' }),
    fonts: fonts(F.sora, F.sora, F.jetbrains),
  },

  // ── 12. Floating UI — pill cards hovering over soft gradient ────────────
  {
    id: 'floating', name: 'Floating UI', type: 'Floating', tone: 'Weightless, soft, AI-product vibe',
    layoutType: 'floating', premium: false, font: 'sans',
    bg: '#f3f5fb', ink: '#1a1d29', card: '#ffffff',
    accent: '#5b6cff', muted: '#6f7488', border: '#e3e7f4',
    colors: colors({ bg: '#f3f5fb', ink: '#1a1d29', card: '#ffffff', accent: '#5b6cff', accentContrast: '#ffffff', border: '#e3e7f4' }),
    fonts: fonts(F.poppins, F.poppins, F.dmMono),
  },

  // ── 13. Spatial Design — Vision Pro-inspired depth panels ───────────────
  {
    id: 'spatial', name: 'Spatial OS', type: 'Spatial Design', tone: 'Futuristic, dimensional, Vision Pro',
    layoutType: 'spatial', premium: false, font: 'sans',
    bg: '#000005', ink: '#eef0ff', card: 'rgba(255,255,255,0.08)',
    accent: '#a8b4ff', muted: '#8288ad', border: 'rgba(168,180,255,0.25)',
    colors: colors({ bg: '#000005', ink: '#eef0ff', card: '#12142a', accent: '#a8b4ff', accentContrast: '#000005', border: '#20224a' }),
    fonts: fonts(F.outfit, F.outfit, F.plexMono),
  },

  // ── 14. Cyberpunk UI — neon on black, glitch energy ─────────────────────
  {
    id: 'cyberpunk', name: 'Cyberpunk 2099', type: 'Cyberpunk', tone: 'Neon, glitch, gaming & tech',
    layoutType: 'cyber', premium: true, font: 'mono',
    bg: '#060409', ink: '#f2e9ff', card: '#120a1c',
    accent: '#ff2ec4', muted: '#8a7f9e', border: '#ff2ec4',
    colors: colors({ bg: '#060409', ink: '#f2e9ff', card: '#120a1c', accent: '#ff2ec4', accentContrast: '#060409', border: '#3a1d4d' }),
    fonts: fonts(F.chakra, F.chakra, F.orbitron),
  },

  // ── 15. Futuristic HUD — sci-fi dashboard readouts ──────────────────────
  {
    id: 'hud', name: 'HUD Interface', type: 'Futuristic HUD', tone: 'Sci-fi, data-dense, mission control',
    layoutType: 'hud', premium: true, font: 'mono',
    bg: '#03110c', ink: '#c9ffe0', card: '#062017',
    accent: '#ffd23f', muted: '#5f8f78', border: '#124032',
    colors: colors({ bg: '#03110c', ink: '#c9ffe0', card: '#062017', accent: '#ffd23f', accentContrast: '#03110c', border: '#124032' }),
    fonts: fonts(F.orbitron, F.plexMono, F.plexMono),
  },

  // ── 16. Liquid UI — organic morphing blobs, fluid motion ────────────────
  {
    id: 'liquid', name: 'Liquid Flow', type: 'Liquid UI', tone: 'Organic, fluid, alive',
    layoutType: 'liquid', premium: true, font: 'sans',
    bg: '#0d1b2a', ink: '#eaf4fb', card: '#14283c',
    accent: '#41ead4', muted: '#7d9bb0', border: '#1e3a52',
    colors: colors({ bg: '#0d1b2a', ink: '#eaf4fb', card: '#14283c', accent: '#41ead4', accentContrast: '#0d1b2a', border: '#1e3a52' }),
    fonts: fonts(F.syne, F.dmSans, F.dmMono),
  },

  // ── 17. Scrollytelling — story chapters as you scroll ───────────────────
  {
    id: 'scrolly', name: 'Scrollyteller', type: 'Scrollytelling', tone: 'Story-driven, cinematic, personal',
    layoutType: 'scrolly', premium: true, font: 'serif',
    bg: '#101418', ink: '#f4f1ea', card: '#1a2027',
    accent: '#ff7847', muted: '#8c9299', border: '#272f38',
    colors: colors({ bg: '#101418', ink: '#f4f1ea', card: '#1a2027', accent: '#ff7847', accentContrast: '#101418', border: '#272f38' }),
    fonts: fonts(F.fraunces, F.workSans, F.dmMono),
  },

  // ── 18. Editorial Design — magazine typography for creators ─────────────
  {
    id: 'editorial', name: 'Editorial', type: 'Editorial', tone: 'Magazine, writerly, refined',
    layoutType: 'magazine', premium: false, font: 'serif',
    bg: '#faf7f2', ink: '#1c1a17', card: '#ffffff',
    accent: '#c2410c', muted: '#757068', border: '#e5dfd4',
    colors: colors({ bg: '#faf7f2', ink: '#1c1a17', card: '#ffffff', accent: '#c2410c', accentContrast: '#ffffff', border: '#e5dfd4' }),
    fonts: fonts(F.playfair, F.workSans, F.dmMono),
  },

  // ── 19. Swiss Design — strict grid, Helvetica, red accents ──────────────
  {
    id: 'swiss', name: 'Swiss International', type: 'Swiss Design', tone: 'Grid, typography, precision',
    layoutType: 'swiss', premium: true, font: 'sans',
    bg: '#ffffff', ink: '#0a0a0a', card: '#ffffff',
    accent: '#e30613', muted: '#616161', border: '#d4d4d4',
    colors: colors({ bg: '#ffffff', ink: '#0a0a0a', card: '#f4f4f4', accent: '#e30613', accentContrast: '#ffffff', border: '#d4d4d4' }),
    fonts: fonts(F.archivo, F.inter, F.plexMono),
  },

  // ── 20. AI Interface — chat-first, assistant-style product look ─────────
  {
    id: 'aiui', name: 'AI Copilot', type: 'AI Interface', tone: 'Conversational, assistant-style',
    layoutType: 'aiui', premium: false, font: 'sans',
    bg: '#101014', ink: '#ececf1', card: '#1d1d24',
    accent: '#10d5a2', muted: '#8e8e9c', border: '#2a2a35',
    colors: colors({ bg: '#101014', ink: '#ececf1', card: '#1d1d24', accent: '#10d5a2', accentContrast: '#101014', border: '#2a2a35' }),
    fonts: fonts(F.sora, F.inter, F.jetbrains),
  },

  // ── Bonus architectures (already shipped, kept live) ────────────────────
  {
    id: 'terminal', name: 'Terminal', type: 'Developer', tone: 'CLI-first, retro-computing',
    layoutType: 'terminal', premium: false, font: 'mono',
    bg: '#0c0f0a', ink: '#c8f5a8', card: '#131810',
    accent: '#7af844', muted: '#5f7a52', border: '#1e2e18',
    colors: colors({ bg: '#0c0f0a', ink: '#c8f5a8', card: '#131810', accent: '#7af844', accentContrast: '#0c0f0a', border: '#1e2e18' }),
    fonts: fonts(F.jetbrains, F.jetbrains, F.jetbrains),
  },
  {
    id: 'split', name: 'Split Sidebar', type: 'Student', tone: 'Sidebar-driven, organised, clear',
    layoutType: 'split', premium: false, font: 'sans',
    bg: '#f6f4ef', ink: '#20242c', card: '#ffffff',
    accent: '#2563eb', muted: '#6b7280', border: '#e2ded4',
    colors: colors({ bg: '#f6f4ef', ink: '#20242c', card: '#ffffff', accent: '#2563eb', accentContrast: '#ffffff', border: '#e2ded4' }),
    fonts: fonts(F.dmSans, F.dmSans, F.dmMono),
  },
  {
    id: 'creator', name: 'Creator Showcase', type: 'Creator', tone: 'Visual-first, bold, social',
    layoutType: 'creator', premium: false, font: 'sans',
    bg: '#0f0e17', ink: '#fffffe', card: '#1a1927',
    accent: '#ff8906', muted: '#a7a9be', border: '#2e2c42',
    colors: colors({ bg: '#0f0e17', ink: '#fffffe', card: '#1a1927', accent: '#ff8906', accentContrast: '#0f0e17', border: '#2e2c42' }),
    fonts: fonts(F.syne, F.dmSans, F.dmMono),
  },
];

// Templates usable on the free plan — everything else needs Pro.
export const freeTemplateIds = new Set(templates.filter((t) => !t.premium).map((t) => t.id));

const byId = new Map(templates.map((t) => [t.id, t]));

/** Resolve a template by id; unknown or missing ids fall back to Bento Grid. */
export function getTemplate(id) {
  return byId.get(id) || byId.get('bento');
}

export const defaultTemplate = getTemplate('bento');
