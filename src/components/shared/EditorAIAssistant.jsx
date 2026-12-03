import React, { useState, useMemo } from 'react';
import { nanoid } from 'nanoid';
import { BLOCK_TYPES, createBlock } from '../../data/defaultPortfolio';
import { callLLM } from '../../services/ai/aiService';

// ─── Capability probe: Gemini polish is optional; the local engine is not ────

const HAS_GEMINI = Boolean(
  typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_GEMINI_API_KEY
);

// ─── Knowledge base for the local (no-API-key) extraction engine ─────────────

const TECH_TAXONOMY = {
  'Languages': [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'C', 'Go', 'Golang', 'Rust',
    'Kotlin', 'Swift', 'PHP', 'Ruby', 'Dart', 'Scala', 'R', 'MATLAB', 'Bash', 'SQL', 'HTML', 'CSS',
  ],
  'Frontend': [
    'React', 'React Native', 'Next.js', 'Vue', 'Nuxt', 'Angular', 'Svelte', 'SvelteKit',
    'Redux', 'Zustand', 'Tailwind', 'Tailwind CSS', 'Bootstrap', 'Framer Motion', 'Three.js',
    'Vite', 'Webpack', 'Jest', 'Vitest', 'Cypress', 'Flutter',
  ],
  'Backend & Data': [
    'Node.js', 'Express', 'Django', 'Flask', 'FastAPI', 'Spring', 'Spring Boot', 'Laravel',
    'Ruby on Rails', '.NET', 'GraphQL', 'REST', 'REST API', 'PostgreSQL', 'Postgres', 'MySQL',
    'MongoDB', 'SQLite', 'Redis', 'Supabase', 'Firebase', 'Prisma', 'Mongo', 'Kafka', 'Spark',
    'Pandas', 'NumPy', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'Keras', 'OpenCV', 'Hugging Face',
  ],
  'Cloud & Tools': [
    'AWS', 'GCP', 'Google Cloud', 'Azure', 'Docker', 'Kubernetes', 'Git', 'GitHub', 'GitLab',
    'CI/CD', 'Linux', 'Nginx', 'Vercel', 'Netlify', 'Render', 'Heroku', 'Cloudflare', 'Terraform',
    'Jira', 'Postman', 'Figma', 'VS Code', 'Selenium', 'Unity', 'Unreal Engine', 'WordPress',
  ],
};

const FLAT_TECH = Object.values(TECH_TAXONOMY).flat();

const ROLE_KEYWORDS = [
  'software engineer', 'full-stack', 'fullstack', 'frontend', 'front-end', 'backend', 'back-end',
  'developer', 'devops', 'data analyst', 'data scientist', 'machine learning', 'ai engineer',
  'ml engineer', 'designer', 'ui/ux', 'product manager', 'project manager', 'consultant',
  'researcher', 'student', 'undergraduate', 'graduate', 'intern', 'freelancer', 'founder',
  'writer', 'author', 'marketer', 'creator', 'architect', 'analyst', 'engineer', 'programmer',
];

const PROJECT_VERB_RE =
  /\b(built|build|developed|develop|created|create|designed|design|launched|shipped|made|engineered|deployed|coded|programmed|implemented|working on|worked on)\b/i;

const BULLET_RE = /^\s*(?:[-–—•*·▸►o]|\d+[.)])\s+/;

const STOPWORDS = new Set([
  'I', "I'm", 'Im', 'My', 'Me', 'We', 'Our', 'The', 'A', 'An', 'And', 'Or', 'But', 'In', 'On',
  'At', 'To', 'For', 'With', 'From', 'By', 'Of', 'Is', 'Am', 'Are', 'Was', 'It', 'Its', 'This',
  'That', 'These', 'Those', 'Have', 'Has', 'Had', 'Do', 'Does', 'Did', 'Will', 'Would', 'Can',
  'Could', 'Should', 'About', 'Based', 'Currently', 'Passionate', 'Love', 'Also', 'Very',
  'Project', 'Projects', 'Built', 'Developed', 'Created', 'Designed', 'Made', 'Skills',
  'Experience', 'Work', 'Working', 'Education', 'Contact', 'Hello', 'Hi', 'Hey', 'Name', 'Role',
  'Location', 'Email', 'Summary', 'Bio', 'India', 'Hello', 'There', 'Years', 'Year', 'Old',
]);

const URL_RE = /\b(?:https?:\/\/|www\.)[^\s,;)"'<>\]]+/gi;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;

// ─── Tone templates ──────────────────────────────────────────────────────────

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'confident', label: 'Confident' },
  { id: 'friendly', label: 'Friendly' },
  { id: 'creative', label: 'Creative' },
];

const TONE_STYLES = {
  professional: {
    tagline: (role, skills) => `${role} specializing in ${skills}, with a focus on quality and reliability.`,
    aboutLead: (role, skills) => `I am a ${role.toLowerCase()} specializing in ${skills}.`,
    aboutClose: () => `I value clean code, clear documentation, and continuous learning.`,
  },
  confident: {
    tagline: (role, skills) => `${role} who ships. Working daily in ${skills}.`,
    aboutLead: (role, skills) => `I'm a ${role.toLowerCase()} who gets things done — my core toolkit is ${skills}.`,
    aboutClose: () => `I take ownership from first commit to production, and I sweat the details.`,
  },
  friendly: {
    tagline: (role, skills) => `${role} having fun building things with ${skills}.`,
    aboutLead: (role, skills) => `Hi! I'm a ${role.toLowerCase()} who loves working with ${skills}.`,
    aboutClose: () => `Always happy to chat about new ideas, collaborations, or a good coffee.`,
  },
  creative: {
    tagline: (role, skills) => `${role} crafting experiences with ${skills}.`,
    aboutLead: (role, skills) => `I'm a ${role.toLowerCase()} who treats code as a craft — my medium is ${skills}.`,
    aboutClose: () => `I turn curiosity into working products and ideas into interfaces people remember.`,
  },
};

// ─── Small helpers ───────────────────────────────────────────────────────────

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();

const stripTrailingPunctuation = (s) => clean(s).replace(/[.,;:]+$/, '');

const stripUrls = (s) => clean(s.replace(URL_RE, '')).replace(/\s{2,}/g, ' ');

const toTitleCase = (s) =>
  clean(s)
    .split(' ')
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');

const uniqueBy = (arr, keyFn) => {
  const seen = new Set();
  return arr.filter((item) => {
    const k = keyFn(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function labelForUrl(url) {
  const u = url.toLowerCase();
  if (u.includes('github.com')) return 'GitHub';
  if (u.includes('linkedin.com')) return 'LinkedIn';
  if (u.includes('twitter.com') || u.includes('x.com')) return 'Twitter / X';
  if (u.includes('medium.com') || u.includes('dev.to') || u.includes('substack.com')) return 'Blog';
  if (u.includes('youtube.com')) return 'YouTube';
  if (u.includes('dribbble.com') || u.includes('behance.net')) return 'Design Portfolio';
  try {
    const host = url.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    const base = host.split('.')[0];
    return base ? toTitleCase(base) : 'Website';
  } catch {
    return 'Website';
  }
}

/** Is a github.com/<owner>/<repo> URL a project repo (not just a profile)? */
function isGithubRepoUrl(url) {
  const m = String(url).match(/github\.com\/([^/]+)\/([^/?#]+)/i);
  if (!m) return false;
  const repo = m[2].toLowerCase();
  return repo !== '' && !['about', 'features', 'topics', 'sponsors', 'collections', 'trending'].includes(repo);
}

// ─── The local heuristic extraction engine ───────────────────────────────────

export function parseRawDetails(raw, tone = 'professional') {
  const text = String(raw || '');
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  const style = TONE_STYLES[tone] || TONE_STYLES.professional;

  // ── Email ──
  const email = (text.match(EMAIL_RE) || [''])[0];

  // ── URLs ──
  const allUrls = uniqueBy(
    (text.match(URL_RE) || []).map(stripTrailingPunctuation),
    (u) => u.toLowerCase()
  );

  // ── Name ──
  let name = '';
  for (const line of lines) {
    const m = line.match(/^(?:my\s+)?name\s*(?:is)?\s*[:\-–]\s*(.{2,60})$/i);
    if (m) { name = stripTrailingPunctuation(m[1]); break; }
  }
  if (!name) {
    for (const line of lines.slice(0, 4)) {
      const m = line.match(/\b(?:i am|i'm|im|myself|this is)\s+([A-Z][A-Za-z.'-]*(?:\s+[A-Z][A-Za-z.'-]*){0,3})\b/);
      if (m && !ROLE_KEYWORDS.some((k) => m[1].toLowerCase().includes(k))) {
        name = clean(m[1]); break;
      }
    }
  }
  if (!name) {
    const first = lines[0];
    const words = first.split(/\s+/);
    const looksLikeName =
      words.length >= 1 && words.length <= 4 &&
      !EMAIL_RE.test(first) && !URL_RE.test(first) && !/\d/.test(first) &&
      words.every((w) => /^[A-Z][A-Za-z.'-]*$/.test(w)) &&
      !ROLE_KEYWORDS.some((k) => first.toLowerCase().includes(k)) &&
      !PROJECT_VERB_RE.test(first);
    if (looksLikeName) name = first;
  }

  // ── Role ──
  let role = '';
  for (const line of lines) {
    const m = line.match(/^(?:role|title|headline|position|designation)\s*[:\-–]\s*(.{2,80})$/i);
    if (m) { role = stripTrailingPunctuation(m[1]); break; }
  }
  if (!role) {
    let best = null;
    for (const line of lines) {
      if (line.length > 90) continue;
      const lower = line.toLowerCase();
      const hit = ROLE_KEYWORDS.find((k) => lower.includes(k));
      if (hit) {
        // Prefer short, name-free lines (they read like a headline)
        if (EMAIL_RE.test(line) || URL_RE.test(line)) continue;
        if (!best || line.length < best.length) best = line;
      }
    }
    if (best) {
      role = clean(
        best
          .replace(BULLET_RE, '')
          .replace(/^(?:i am|i'm|im|currently a|a)\s+/i, '')
          .replace(/\s*[|.].*$/, '')
      );
      if (role.length > 60) role = '';
    }
  }

  // ── Location ──
  let location = '';
  for (const line of lines) {
    const m = line.match(/^(?:location|based (?:in|at)|from)\s*[:\-–]?\s*(.{2,60})$/i);
    if (m) { location = stripTrailingPunctuation(m[1]); break; }
  }
  if (!location) {
    const m = text.match(/\bbased in\s+([A-Z][A-Za-z .,'-]{2,40})/);
    if (m) location = stripTrailingPunctuation(m[1]);
  }

  // ── Skills ──
  const foundSkills = [];
  const addSkill = (s) => {
    const v = clean(s);
    if (!v || v.length > 30) return;
    const key = v.toLowerCase();
    if (!foundSkills.some((x) => x.toLowerCase() === key)) foundSkills.push(v);
  };

  // 1) Known tech terms anywhere in the text (longest names first so
  //    "React Native" wins over "React", "C++" over "C").
  const sortedTech = [...FLAT_TECH].sort((a, b) => b.length - a.length);
  const haystack = text.toLowerCase();
  for (const tech of sortedTech) {
    const re = new RegExp(`(^|[^A-Za-z0-9.+#])${escapeRegExp(tech.toLowerCase())}([^A-Za-z0-9.+#]|$)`, 'i');
    if (re.test(haystack)) addSkill(tech);
  }

  // 2) Explicit "Skills: a, b, c" style lines.
  for (const line of lines) {
    const m = line.match(/^(?:skills|tech stack|technologies|stack|toolkit)\s*[:\-–]\s*(.+)$/i);
    if (m) {
      m[1].split(/[,/·|]| and /i).forEach((part) => addSkill(stripTrailingPunctuation(part)));
    }
  }

  // 3) Comma-separated runs of Capitalized tokens (e.g. "React, Redux, Figma")
  //    that are not sentences and not the name line.
  for (const line of lines) {
    if (line === name || EMAIL_RE.test(line) || URL_RE.test(line)) continue;
    if (!/,/.test(line)) continue;
    const parts = line.split(',').map((p) => stripTrailingPunctuation(p.replace(BULLET_RE, '')));
    const capParts = parts.filter(
      (p) => p && /^[A-Z][A-Za-z0-9.+#]{1,18}$/.test(p) && !STOPWORDS.has(p) &&
        !foundSkills.some((s) => s.toLowerCase() === p.toLowerCase())
    );
    if (capParts.length >= 2 && capParts.length === parts.filter(Boolean).length) {
      capParts.forEach(addSkill);
    }
  }

  // Group skills into taxonomy categories
  const skillCategories = [];
  const used = new Set();
  for (const [label, terms] of Object.entries(TECH_TAXONOMY)) {
    const items = foundSkills.filter((s) => {
      if (used.has(s.toLowerCase())) return false;
      const hit = terms.some(
        (t) => s.toLowerCase() === t.toLowerCase()
      );
      return hit;
    });
    items.forEach((s) => used.add(s.toLowerCase()));
    if (items.length) skillCategories.push({ label, items });
  }
  const leftovers = foundSkills.filter((s) => !used.has(s.toLowerCase()));
  if (leftovers.length) {
    skillCategories.push({ label: 'Core Skills', items: leftovers });
  }

  // ── Projects ──
  const githubProfileUrls = [];
  const projects = [];

  for (const line of lines) {
    if (line === name) continue;
    const urls = (line.match(URL_RE) || []).map(stripTrailingPunctuation);
    const repoUrls = urls.filter(isGithubRepoUrl);
    const otherUrls = urls.filter((u) => !isGithubRepoUrl(u) && !u.toLowerCase().includes('github.com'));

    const isProjectish =
      BULLET_RE.test(line) ||
      PROJECT_VERB_RE.test(line) ||
      /^project\s*[:\-–]/i.test(line) ||
      repoUrls.length > 0;

    if (!isProjectish) continue;
    if (EMAIL_RE.test(line) && line.length < 80) continue;

    // Title: text before the first strong separator, else first ~8 words.
    let title = line
      .replace(BULLET_RE, '')
      .replace(/^project\s*[:\-–]\s*/i, '');
    const sepSplit = title.split(/\s+[–—|·]\s+|\s+[-–—]\s+(?=[A-Z0-9])/);
    title = clean(sepSplit[0]);
    title = title
      .replace(URL_RE, '')
      .replace(PROJECT_VERB_RE, '')
      .replace(/^(?:an?|the)\s+/i, '')
      .replace(/[,;:.\s]+$/, '');
    title = clean(title);
    if (!title) continue;
    const words = title.split(/\s+/);
    if (words.length > 8) title = words.slice(0, 8).join(' ');
    title = title.charAt(0).toUpperCase() + title.slice(1);

    const description = stripUrls(line.replace(BULLET_RE, '')) || title;
    const tech = foundSkills.filter((s) =>
      new RegExp(`(^|[^A-Za-z0-9.+#])${escapeRegExp(s.toLowerCase())}([^A-Za-z0-9.+#]|$)`, 'i').test(line.toLowerCase())
    );

    projects.push({
      id: nanoid(6),
      title,
      status: 'LIVE',
      description,
      tag: tech.slice(0, 3).join(' · '),
      highlights: [],
      tech,
      github: repoUrls[0] || '',
      demo: otherUrls[0] || '',
    });

    // Non-repo github URLs are profile links, not projects.
    urls.filter((u) => u.toLowerCase().includes('github.com') && !isGithubRepoUrl(u))
      .forEach((u) => githubProfileUrls.push(u));

    if (projects.length >= 6) break;
  }

  // ── Links (contact page) ──
  const linkUrls = allUrls.filter(
    (u) => !projects.some((p) => p.github === u || p.demo === u) && !githubProfileUrls.includes(u)
  );
  const links = uniqueBy(
    linkUrls.map((url) => ({ label: labelForUrl(url), url })),
    (l) => l.url.toLowerCase()
  ).slice(0, 6);
  githubProfileUrls.slice(0, 1).forEach((u) => {
    if (!links.some((l) => l.url.toLowerCase() === u.toLowerCase())) {
      links.push({ label: 'GitHub', url: u });
    }
  });

  // ── Composed copy (tagline + about body) ──
  const topSkills = foundSkills.slice(0, 4);
  const skillsSentence = topSkills.length > 1
    ? `${topSkills.slice(0, -1).join(', ')} and ${topSkills[topSkills.length - 1]}`
    : topSkills[0] || 'modern web technologies';
  const finalRole = role || 'Developer';
  const tagline = style.tagline(finalRole, skillsSentence);

  const projectMention = projects.length
    ? `Recently I ${projects.length === 1 ? 'built' : 'shipped'} ${projects.slice(0, 2).map((p) => p.title).join(' and ')}${projects.length > 2 ? ' among other projects' : ''}.`
    : '';
  const about = [
    style.aboutLead(finalRole, skillsSentence),
    projectMention,
    location ? `I'm based in ${location}.` : '',
    style.aboutClose(),
  ]
    .filter(Boolean)
    .join(' ');

  if (!name && !email && !role && projects.length === 0 && foundSkills.length === 0) {
    return null; // nothing usable was found
  }

  return {
    hero: {
      name: name || '',
      role: finalRole,
      tagline,
      location: location || '',
      email: email || '',
    },
    about: { body: about },
    projects,
    skillCategories,
    links,
    email,
  };
}

// ─── Gemini polish (optional, only when VITE_GEMINI_API_KEY is set) ──────────

const POLISH_SPECS = {
  hero: {
    instruction: (tone) =>
      `Rewrite this portfolio hero data with a ${tone} tone. Return a JSON object with keys "name" (keep as-is), "role" (max 8 words), "tagline" (max 18 words), "location" (keep as-is or empty string), "email" (keep as-is). Never invent facts.`,
  },
  about: {
    instruction: (tone) =>
      `Rewrite this portfolio "About me" body with a ${tone} tone, 2-3 short sentences. Return a JSON object with key "body". Never invent facts, keep every real detail.`,
  },
  projects: {
    instruction: (tone) =>
      `Improve these portfolio project entries with a ${tone} tone: sharper titles (max 6 words) and one crisp description each (max 20 words), keeping every URL and technology. Return a JSON object with key "projects": array of {title, description, tech (array of strings), github, demo}.`,
  },
  skills: {
    instruction: (tone) =>
      `Organize these skills into categories for a portfolio. Return a JSON object with key "categories": array of {label, items (array of skill strings)}. Do not add skills that are not in the list.`,
  },
  contact: {
    instruction: (tone) =>
      `Clean up these contact links: nice display labels (e.g. "GitHub", "LinkedIn", "Personal Site"). Return a JSON object with key "links": array of {label, url}. Keep every URL exactly as provided.`,
  },
};

function sanitizePolished(sectionKey, result) {
  if (!result || typeof result !== 'object') return null;
  const str = (v) => (typeof v === 'string' ? v.trim() : '');

  if (sectionKey === 'hero') {
    return {
      name: str(result.name),
      role: str(result.role),
      tagline: str(result.tagline),
      location: str(result.location),
      email: str(result.email),
    };
  }
  if (sectionKey === 'about' && typeof result.body === 'string') {
    return { body: result.body.trim() };
  }
  if (sectionKey === 'projects' && Array.isArray(result.projects)) {
    return {
      projects: result.projects
        .filter((p) => p && typeof p === 'object')
        .map((p) => ({
          ...p,
          title: str(p.title),
          description: typeof p.description === 'string' ? p.description : '',
          tech: Array.isArray(p.tech) ? p.tech.map(str).filter(Boolean) : [],
        }))
        .filter((p) => p.title),
    };
  }
  if (sectionKey === 'skills' && Array.isArray(result.categories)) {
    return {
      categories: result.categories
        .filter((c) => c && typeof c === 'object' && Array.isArray(c.items))
        .map((c) => ({ label: str(c.label) || 'Skills', items: c.items.map(str).filter(Boolean) }))
        .filter((c) => c.items.length),
    };
  }
  if (sectionKey === 'contact' && Array.isArray(result.links)) {
    return {
      links: result.links
        .filter((l) => l && typeof l === 'object' && typeof l.url === 'string')
        .map((l) => ({ label: str(l.label) || 'Link', url: l.url.trim() })),
    };
  }
  return null;
}

// ─── Demo filler for the textarea ────────────────────────────────────────────

const EXAMPLE_TEXT = `My name is Aarav Sharma. I'm a full-stack developer based in Bengaluru, India.

I have built a real-time chat app with React, Node.js and Socket.io — github.com/aarav/chatwave
Developed an expense tracker using Next.js, TypeScript and Supabase, deployed on Vercel.

Skills: React, TypeScript, Node.js, PostgreSQL, Docker, Tailwind, Git

Email: aarav.dev@example.com
LinkedIn: https://www.linkedin.com/in/aaravsharma
Portfolio: https://aarav.dev`;

// ─── Preview row primitives ──────────────────────────────────────────────────

const cardStyle = {
  background: '#141412',
  border: '1px solid #2a2a26',
  borderRadius: 12,
  padding: 14,
  marginBottom: 12,
};

function Chip({ children }) {
  return (
    <span
      style={{
        display: 'inline-block',
        fontSize: 10.5,
        fontWeight: 700,
        color: '#a3e635',
        background: '#1a2413',
        border: '1px solid #2f4a1e',
        borderRadius: 999,
        padding: '2px 8px',
        margin: '0 6px 6px 0',
      }}
    >
      {children}
    </span>
  );
}

function FieldRow({ label, value }) {
  if (!value) return null;
  return (
    <div style={{ display: 'flex', gap: 10, marginBottom: 5, alignItems: 'baseline' }}>
      <span style={{ fontSize: 10, color: '#777', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', minWidth: 62, flexShrink: 0 }}>
        {label}
      </span>
      <span style={{ fontSize: 12.5, color: '#e5e5e0', lineHeight: 1.45 }}>{value}</span>
    </div>
  );
}

function SectionCard({ icon, title, included, onToggle, onPolish, polishing, polished, children }) {
  return (
    <div style={{ ...cardStyle, opacity: included ? 1 : 0.45 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <button
          type="button"
          onClick={onToggle}
          title={included ? 'Exclude this section' : 'Include this section'}
          style={{
            width: 18, height: 18, flexShrink: 0, borderRadius: 5,
            border: included ? '1px solid #a3e635' : '1px solid #555',
            background: included ? '#a3e635' : 'transparent',
            color: '#0c0c0a', fontSize: 12, fontWeight: 900, lineHeight: 1,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {included ? '✓' : ''}
        </button>
        <span style={{ fontSize: 13.5, fontWeight: 800, color: '#f0f0ec' }}>
          {icon} {title}
        </span>
        {HAS_GEMINI && (
          <button
            type="button"
            onClick={onPolish}
            disabled={polishing}
            style={{
              marginLeft: 'auto', background: polished ? '#1a2413' : 'transparent',
              border: '1px solid #a3e63555', color: '#a3e635', borderRadius: 6,
              fontSize: 10.5, fontWeight: 700, padding: '3px 9px', cursor: polishing ? 'wait' : 'pointer',
              opacity: polishing ? 0.6 : 1,
            }}
          >
            {polishing ? 'Polishing…' : polished ? '✦ Polished' : '✦ Polish with Gemini'}
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function EditorAIAssistant({ onUpdate, onClose }) {
  const [rawText, setRawText] = useState('');
  const [tone, setTone] = useState('professional');
  const [extract, setExtract] = useState(null);
  const [included, setIncluded] = useState({ hero: true, about: true, projects: true, skills: true, contact: true });
  const [polishing, setPolishing] = useState({});
  const [polished, setPolished] = useState({});
  const [applyState, setApplyState] = useState('idle'); // 'idle' | 'done'

  const generated = extract;
  const includedCount = useMemo(
    () => Object.values(included).filter(Boolean).length,
    [included]
  );

  const handleGenerate = () => {
    const result = parseRawDetails(rawText, tone);
    setExtract(result);
    setPolished({});
    setApplyState('idle');
  };

  const toggleInclude = (key) =>
    setIncluded((prev) => ({ ...prev, [key]: !prev[key] }));

  const handlePolish = async (key) => {
    if (!extract || polishing[key]) return;
    setPolishing((p) => ({ ...p, [key]: true }));
    try {
      const payload =
        key === 'hero' ? extract.hero
        : key === 'about' ? extract.about
        : key === 'projects' ? { projects: extract.projects }
        : key === 'skills' ? { categories: extract.skillCategories }
        : { links: extract.links, email: extract.email };

      const result = await callLLM({
        prompt: `Raw data:\n${JSON.stringify(payload, null, 2)}\n\nOriginal freeform notes:\n"""${rawText.slice(0, 2000)}"""`,
        systemInstruction: POLISH_SPECS[key].instruction(tone),
        jsonMode: true,
        temperature: 0.5,
      });

      const cleanResult = sanitizePolished(key, result);
      if (!cleanResult) return; // API failed or unusable — keep the local result

      setExtract((prev) => {
        if (!prev) return prev;
        if (key === 'hero') return { ...prev, hero: { ...prev.hero, ...cleanResult } };
        if (key === 'about') return { ...prev, about: cleanResult };
        if (key === 'projects') return { ...prev, projects: cleanResult.projects || prev.projects };
        if (key === 'skills') return { ...prev, skillCategories: cleanResult.categories || prev.skillCategories };
        if (key === 'contact') return { ...prev, links: cleanResult.links || prev.links };
        return prev;
      });
      setPolished((p) => ({ ...p, [key]: true }));
    } catch {
      // Silent: the local extraction remains the source of truth.
    } finally {
      setPolishing((p) => ({ ...p, [key]: false }));
    }
  };

  // ── Apply: one functional update per portfolio, section by section ──
  const handleApply = () => {
    if (!extract) return;
    onUpdate((p) => {
      const pages = { ...(p.pages || {}) };
      const blocksOf = (key) => (Array.isArray(pages[key]?.blocks) ? [...pages[key].blocks] : null);

      const findBlockIdx = (blocks, type) => blocks.findIndex((b) => b && b.type === type);

      // HERO — lives on the home page
      if (included.hero && extract.hero) {
        const blocks = blocksOf('home') || [];
        const hero = extract.hero;
        const fields = {};
        Object.entries(hero).forEach(([k, v]) => {
          if (typeof v === 'string' && v.trim()) fields[k] = v.trim();
        });
        const idx = findBlockIdx(blocks, BLOCK_TYPES.HERO);
        if (idx >= 0) blocks[idx] = { ...blocks[idx], ...fields };
        else blocks.unshift(createBlock(BLOCK_TYPES.HERO, fields));
        pages.home = { ...(pages.home || {}), blocks };
      }

      // ABOUT body — prefer the about page, fall back to home
      if (included.about && extract.about?.body) {
        let target = blocksOf('about');
        if (!target || findBlockIdx(target, BLOCK_TYPES.ABOUT) < 0) target = blocksOf('home');
        if (!target) target = [];
        const idx = findBlockIdx(target, BLOCK_TYPES.ABOUT);
        if (idx >= 0) target[idx] = { ...target[idx], body: extract.about.body };
        else target.push(createBlock(BLOCK_TYPES.ABOUT, { body: extract.about.body }));
        const pageKey = findBlockIdx(blocksOf('about') || [], BLOCK_TYPES.ABOUT) >= 0 ? 'about' : 'home';
        pages[pageKey] = { ...(pages[pageKey] || {}), blocks: target };
      }

      // PROJECTS — prefer home, then work; merge (never duplicate titles)
      if (included.projects && extract.projects?.length) {
        let target = blocksOf('home');
        if (!target || findBlockIdx(target, BLOCK_TYPES.PROJECTS) < 0) target = blocksOf('work');
        if (!target) target = [];
        const idx = findBlockIdx(target, BLOCK_TYPES.PROJECTS);
        const existingTitles = new Set(
          idx >= 0
            ? (target[idx].projects || []).map((pr) => (pr.title || '').toLowerCase())
            : []
        );
        const fresh = extract.projects.filter((pr) => !existingTitles.has(pr.title.toLowerCase()));
        if (idx >= 0) {
          target[idx] = { ...target[idx], projects: [...fresh, ...(target[idx].projects || [])] };
        } else {
          target.push(createBlock(BLOCK_TYPES.PROJECTS, {
            heading: 'Selected Work',
            projects: fresh,
          }));
        }
        const pageKey = findBlockIdx(blocksOf('home') || [], BLOCK_TYPES.PROJECTS) >= 0 ? 'home' : 'work';
        pages[pageKey] = { ...(pages[pageKey] || {}), blocks: target };
      }

      // SKILLS — merge items per category label, add new categories
      if (included.skills && extract.skillCategories?.length) {
        let target = blocksOf('home');
        if (!target) target = [];
        const idx = findBlockIdx(target, BLOCK_TYPES.SKILLS);
        if (idx >= 0) {
          const existingCats = (target[idx].categories || []).map((c) => ({
            label: c.label,
            items: [...(c.items || [])],
          }));
          extract.skillCategories.forEach((cat) => {
            const match = existingCats.find((c) => (c.label || '').toLowerCase() === cat.label.toLowerCase());
            if (match) {
              const items = new Set(match.items.map((s) => s.toLowerCase()));
              match.items = [...match.items, ...cat.items.filter((s) => !items.has(s.toLowerCase()))];
            } else {
              existingCats.push({ label: cat.label, items: [...cat.items] });
            }
          });
          // existingCats objects are fresh copies — safe to write back immutably.
          target[idx] = { ...target[idx], categories: existingCats };
        } else {
          target.push(createBlock(BLOCK_TYPES.SKILLS, { categories: extract.skillCategories }));
        }
        pages.home = { ...(pages.home || {}), blocks: target };
      }

      // CONTACT — email + social links on the contact page (fall back: any page)
      if (included.contact && (extract.email || extract.links?.length)) {
        let pageKey = 'contact';
        let target = blocksOf('contact');
        if (!target || findBlockIdx(target, BLOCK_TYPES.CONTACT) < 0) {
          pageKey = Object.keys(pages).find((k) => {
            const bl = pages[k]?.blocks;
            return Array.isArray(bl) && findBlockIdx(bl, BLOCK_TYPES.CONTACT) >= 0;
          }) || 'contact';
          target = blocksOf(pageKey) || [];
        }
        const idx = findBlockIdx(target, BLOCK_TYPES.CONTACT);
        if (idx >= 0) {
          const block = target[idx];
          const nextBlock = { ...block };
          if (extract.email && !nextBlock.email) nextBlock.email = extract.email;
          if (extract.links?.length) {
            const existingUrls = new Set((block.links || []).map((l) => (l.url || '').toLowerCase()));
            nextBlock.links = [...(block.links || []), ...extract.links.filter((l) => !existingUrls.has(l.url.toLowerCase()))];
          }
          target[idx] = nextBlock;
        } else {
          target.push(createBlock(BLOCK_TYPES.CONTACT, {
            email: extract.email || '',
            links: extract.links || [],
          }));
        }
        pages[pageKey] = { ...(pages[pageKey] || {}), blocks: target };
      }

      return { ...p, pages };
    });
    setApplyState('done');
    setTimeout(() => onClose?.(), 900);
  };

  const hasAnyContent = generated && (
    (generated.hero && Object.values(generated.hero).some(Boolean)) ||
    generated.about?.body ||
    generated.projects?.length ||
    generated.skillCategories?.length ||
    generated.links?.length
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI Assistant"
      style={{
        position: 'fixed', inset: 0, zIndex: 9000,
        background: 'rgba(5, 8, 4, 0.72)', backdropFilter: 'blur(6px)',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <aside
        style={{
          position: 'absolute', top: 0, right: 0, height: '100%',
          width: 'min(480px, 100vw)', background: '#101210',
          borderLeft: '1px solid #2a2a26', boxShadow: '-24px 0 60px rgba(0,0,0,0.5)',
          display: 'flex', flexDirection: 'column', color: '#e5e5e0',
        }}
      >
        {/* Header */}
        <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid #232320' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <strong style={{ fontSize: 16, color: '#f0f0ec' }}>✨ AI Assistant</strong>
            {HAS_GEMINI && (
              <span style={{ fontSize: 9.5, fontWeight: 800, color: '#a3e635', border: '1px solid #a3e63544', borderRadius: 999, padding: '1px 7px' }}>
                GEMINI READY
              </span>
            )}
            <button
              onClick={onClose}
              aria-label="Close AI Assistant"
              style={{ marginLeft: 'auto', background: '#1c1c1a', border: 'none', color: '#aaa', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontSize: 15 }}
            >
              ✕
            </button>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 12.5, color: '#8a8a84', lineHeight: 1.5 }}>
            Paste anything about yourself — a bio, notes, links. The local engine structures it into your portfolio. No API key needed.
          </p>
        </div>

        {/* Scrollable body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {/* Step 1 — raw text */}
          <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: '#999', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
            1 · Your raw details
          </label>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={8}
            placeholder={'e.g.\nMy name is Priya Verma. I\'m a frontend developer in Pune.\nBuilt a recipe app with React Native — github.com/priya/foodly\nSkills: React, TypeScript, Firebase\nEmail: priya@example.com'}
            style={{
              width: '100%', boxSizing: 'border-box', background: '#0b0c0a',
              border: '1px solid #2c2c28', borderRadius: 10, color: '#e5e5e0',
              fontSize: 13, lineHeight: 1.55, padding: '12px 14px', resize: 'vertical',
              fontFamily: 'inherit',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
            <button
              type="button"
              onClick={() => setRawText(EXAMPLE_TEXT)}
              style={{ background: 'none', border: 'none', color: '#a3e635', fontSize: 11.5, cursor: 'pointer', padding: 0, fontWeight: 600 }}
            >
              Paste an example →
            </button>
            <span style={{ marginLeft: 'auto', fontSize: 11, color: '#666', fontFamily: 'DM Mono, monospace' }}>
              {rawText.length} chars
            </span>
          </div>

          {/* Step 2 — tone */}
          <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: '#999', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '20px 0 8px' }}>
            2 · Tone
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTone(t.id)}
                style={{
                  fontSize: 12, fontWeight: 700, padding: '6px 14px', borderRadius: 999, cursor: 'pointer',
                  border: tone === t.id ? '1px solid #a3e635' : '1px solid #33332f',
                  background: tone === t.id ? '#1a2413' : 'transparent',
                  color: tone === t.id ? '#a3e635' : '#999',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Step 3 — generate */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={!rawText.trim()}
            style={{
              width: '100%', marginTop: 18, padding: '11px 0', borderRadius: 10, cursor: rawText.trim() ? 'pointer' : 'not-allowed',
              background: rawText.trim() ? '#a3e635' : '#2c2c28', color: rawText.trim() ? '#0c0c0a' : '#777',
              border: 'none', fontSize: 13.5, fontWeight: 900,
              boxShadow: rawText.trim() ? '0 4px 16px rgba(163, 230, 53, 0.22)' : 'none',
            }}
          >
            ⚡ Generate preview
          </button>

          {/* Results */}
          {generated && !hasAnyContent && (
            <div style={{ ...cardStyle, marginTop: 18, textAlign: 'center' }}>
              <p style={{ margin: 0, fontSize: 13, color: '#999', lineHeight: 1.5 }}>
                Hmm — I couldn't find anything structured in that text. Try including a name, a role, some project notes or a list of skills.
              </p>
            </div>
          )}

          {generated && hasAnyContent && (
            <>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: '#999', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '24px 0 10px' }}>
                3 · Preview — untick anything you don't want
              </label>

              {generated.hero && Object.values(generated.hero).some(Boolean) && (
                <SectionCard
                  icon="⌂" title="Hero"
                  included={included.hero}
                  onToggle={() => toggleInclude('hero')}
                  onPolish={() => handlePolish('hero')}
                  polishing={polishing.hero}
                  polished={polished.hero}
                >
                  <FieldRow label="Name" value={generated.hero.name} />
                  <FieldRow label="Role" value={generated.hero.role} />
                  <FieldRow label="Tagline" value={generated.hero.tagline} />
                  <FieldRow label="Location" value={generated.hero.location} />
                  <FieldRow label="Email" value={generated.hero.email} />
                </SectionCard>
              )}

              {generated.about?.body && (
                <SectionCard
                  icon="◉" title="About me"
                  included={included.about}
                  onToggle={() => toggleInclude('about')}
                  onPolish={() => handlePolish('about')}
                  polishing={polishing.about}
                  polished={polished.about}
                >
                  <p style={{ margin: 0, fontSize: 12.5, color: '#d4d4cf', lineHeight: 1.6 }}>
                    {generated.about.body}
                  </p>
                </SectionCard>
              )}

              {generated.projects?.length > 0 && (
                <SectionCard
                  icon="◈" title={`Projects (${generated.projects.length})`}
                  included={included.projects}
                  onToggle={() => toggleInclude('projects')}
                  onPolish={() => handlePolish('projects')}
                  polishing={polishing.projects}
                  polished={polished.projects}
                >
                  {generated.projects.map((p) => (
                    <div key={p.id || p.title} style={{ marginBottom: 12, paddingBottom: 10, borderBottom: '1px dashed #262622' }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#f0f0ec', marginBottom: 3 }}>{p.title}</div>
                      <div style={{ fontSize: 12, color: '#a5a59e', lineHeight: 1.5, marginBottom: 6 }}>{p.description}</div>
                      {p.tech?.slice(0, 5).map((t) => <Chip key={t}>{t}</Chip>)}
                      {p.github && <Chip>⌥ GitHub</Chip>}
                      {p.demo && <Chip>↗ Demo</Chip>}
                    </div>
                  ))}
                </SectionCard>
              )}

              {generated.skillCategories?.length > 0 && (
                <SectionCard
                  icon="◆" title="Skills"
                  included={included.skills}
                  onToggle={() => toggleInclude('skills')}
                  onPolish={() => handlePolish('skills')}
                  polishing={polishing.skills}
                  polished={polished.skills}
                >
                  {generated.skillCategories.map((cat) => (
                    <div key={cat.label} style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 10.5, fontWeight: 800, color: '#8a8a84', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>
                        {cat.label}
                      </div>
                      <div>{cat.items.map((s) => <Chip key={s}>{s}</Chip>)}</div>
                    </div>
                  ))}
                </SectionCard>
              )}

              {(generated.links?.length > 0 || generated.email) && (
                <SectionCard
                  icon="◎" title="Contact & links"
                  included={included.contact}
                  onToggle={() => toggleInclude('contact')}
                  onPolish={() => handlePolish('contact')}
                  polishing={polishing.contact}
                  polished={polished.contact}
                >
                  <FieldRow label="Email" value={generated.email} />
                  {generated.links?.map((l) => (
                    <FieldRow key={l.url} label={l.label} value={l.url} />
                  ))}
                </SectionCard>
              )}
            </>
          )}
        </div>

        {/* Sticky footer — apply */}
        {generated && hasAnyContent && (
          <div style={{ padding: '14px 20px', borderTop: '1px solid #232320', background: '#0d0f0c' }}>
            <button
              type="button"
              onClick={handleApply}
              disabled={applyState === 'done' || includedCount === 0}
              style={{
                width: '100%', padding: '12px 0', borderRadius: 10, border: 'none',
                cursor: applyState === 'done' || includedCount === 0 ? 'default' : 'pointer',
                background: applyState === 'done' ? '#1a2413' : '#a3e635',
                color: applyState === 'done' ? '#a3e635' : '#0c0c0a',
                fontSize: 13.5, fontWeight: 900,
              }}
            >
              {applyState === 'done'
                ? '✓ Applied to portfolio'
                : includedCount === 0
                  ? 'Select at least one section'
                  : `Apply to portfolio (${includedCount} section${includedCount === 1 ? '' : 's'})`}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
