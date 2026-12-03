import React, { useState, useRef } from 'react';
import { nanoid } from 'nanoid';
import { BLOCK_TYPES } from '../data/defaultPortfolio';
import ImageCropModal from '../components/shared/ImageCropModal';

// ─── Block metadata (shared with the section navigator) ──────────────────────

export const BLOCK_LABELS = {
  [BLOCK_TYPES.HERO]: 'Hero / Header',
  [BLOCK_TYPES.ABOUT]: 'About Me',
  [BLOCK_TYPES.PROJECTS]: 'Projects',
  [BLOCK_TYPES.SKILLS]: 'Skills / Toolkit',
  [BLOCK_TYPES.STATS]: 'Stats',
  [BLOCK_TYPES.BOOKS]: 'Books',
  [BLOCK_TYPES.RESEARCH]: 'Research',
  [BLOCK_TYPES.CONTACT]: 'Contact',
  [BLOCK_TYPES.QUOTE]: 'Quote',
  [BLOCK_TYPES.TIMELINE]: 'Timeline',
  [BLOCK_TYPES.CUSTOM_TEXT]: 'Custom Text',
  [BLOCK_TYPES.DIVIDER]: 'Divider',
  [BLOCK_TYPES.TESTIMONIALS]: 'Testimonials',
  [BLOCK_TYPES.CONTACT_FORM]: 'Contact Form',
  [BLOCK_TYPES.BLOG]: 'Blog / Case Study',
};

export const BLOCK_ICONS = {
  [BLOCK_TYPES.HERO]: '⌂',
  [BLOCK_TYPES.ABOUT]: '◉',
  [BLOCK_TYPES.PROJECTS]: '◈',
  [BLOCK_TYPES.SKILLS]: '◆',
  [BLOCK_TYPES.STATS]: '▦',
  [BLOCK_TYPES.BOOKS]: '◧',
  [BLOCK_TYPES.RESEARCH]: '◬',
  [BLOCK_TYPES.CONTACT]: '◎',
  [BLOCK_TYPES.QUOTE]: '❝',
  [BLOCK_TYPES.TIMELINE]: '◐',
  [BLOCK_TYPES.CUSTOM_TEXT]: '◻',
  [BLOCK_TYPES.DIVIDER]: '—',
  [BLOCK_TYPES.TESTIMONIALS]: '❝',
  [BLOCK_TYPES.CONTACT_FORM]: '✉',
  [BLOCK_TYPES.BLOG]: '◧',
};

// ─── Small shared field primitives ───────────────────────────────────────────

function Input({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <label className="cfx-field">
      <span className="cfx-field-label">{label}</span>
      <input type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

function Textarea({ label, value, onChange, placeholder, rows = 4 }) {
  return (
    <label className="cfx-field">
      <span className="cfx-field-label">{label}</span>
      <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} />
    </label>
  );
}

// Neat item card with drag-less reorder arrows + trash on hover.
function ItemCard({ title, index, count, onMove, onRemove, children }) {
  return (
    <div className="cfx-item-card">
      <div className="cfx-item-card-head">
        <span className="cfx-item-card-index">{index + 1}</span>
        <strong className="cfx-item-card-title">{title}</strong>
        <div className="cfx-item-card-tools">
          {index > 0 && (
            <button type="button" className="cfx-mini-btn" title="Move up" onClick={() => onMove(index, index - 1)}>
              ↑
            </button>
          )}
          {index < count - 1 && (
            <button type="button" className="cfx-mini-btn" title="Move down" onClick={() => onMove(index, index + 1)}>
              ↓
            </button>
          )}
          <button type="button" className="cfx-mini-btn danger" title="Remove" onClick={onRemove}>
            ✕
          </button>
        </div>
      </div>
      <div className="cfx-item-card-body">{children}</div>
    </div>
  );
}

// Generic move helper for item arrays: swaps positions `from` and `to`.
function moveItem(list, setUpdater, from, to) {
  const next = [...list];
  [next[from], next[to]] = [next[to], next[from]];
  setUpdater(next);
}

// ─── Block-specific editors ──────────────────────────────────────────────────

function HeroEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  const [cropSrc, setCropSrc] = useState(null);
  const fileInputRef = useRef(null);

  // File selection → data URL → crop modal → confirmed crop into hero.avatar
  const handleFileSelected = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCropSrc(String(ev.target?.result || ''));
    reader.readAsDataURL(file);
  };

  const handleCropComplete = (croppedDataUrl) => {
    upd('avatar', croppedDataUrl);
    setCropSrc(null);
  };

  return (
    <div className="cfx-fields">
      {/* Profile photo: upload → crop → avatar */}
      <div className="cfx-field">
        <span className="cfx-field-label">Profile photo</span>
        <div className="cfx-photo-row">
          <div className="cfx-avatar">
            {data.avatar ? (
              <img src={data.avatar} alt="Profile" />
            ) : (
              <span className="cfx-avatar-placeholder">🙂</span>
            )}
            <button
              type="button"
              className="cfx-avatar-cam"
              title="Upload photo"
              onClick={() => fileInputRef.current?.click()}
            >
              📷
            </button>
          </div>

          <div className="cfx-photo-actions">
            <button
              type="button"
              className="cfx-photo-upload"
              onClick={() => fileInputRef.current?.click()}
            >
              Upload photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileSelected}
            />
            {data.avatar && (
              <button type="button" className="cfx-photo-remove" onClick={() => upd('avatar', '')}>
                Remove photo
              </button>
            )}
          </div>
        </div>
      </div>

      <Input label="Your name" value={data.name} onChange={(v) => upd('name', v)} placeholder="e.g. Ankur Rana" />
      <Input label="Role / Headline" value={data.role} onChange={(v) => upd('role', v)} placeholder="Developer · Author · Researcher" />
      <Textarea label="Tagline" value={data.tagline} onChange={(v) => upd('tagline', v)} placeholder="Building software, exploring ideas..." rows={2} />
      <Input label="Location" value={data.location} onChange={(v) => upd('location', v)} placeholder="New Delhi, India" />
      <Input label="Email" type="email" value={data.email} onChange={(v) => upd('email', v)} placeholder="you@example.com" />
      <Input label="Primary CTA label" value={data.ctaLabel} onChange={(v) => upd('ctaLabel', v)} placeholder="View my work" />
      <Input label="Secondary CTA label" value={data.secondaryLabel} onChange={(v) => upd('secondaryLabel', v)} placeholder="Let's talk" />
      <div className="cfx-field cfx-toggle-row">
        <span className="cfx-field-label">Show stats bar</span>
        <button
          className={`cfx-toggle${data.showStats ? ' on' : ''}`}
          onClick={() => upd('showStats', !data.showStats)}
        >
          <i />
        </button>
      </div>
      {data.showStats && (
        <div className="cfx-subgroup">
          <p className="cfx-subgroup-label">Stats</p>
          {(data.stats || []).map((s, i) => (
            <div key={i} className="cfx-row">
              <input value={s.value} onChange={(e) => {
                const next = [...data.stats];
                next[i] = { ...next[i], value: e.target.value };
                upd('stats', next);
              }} placeholder="5" />
              <input value={s.label} onChange={(e) => {
                const next = [...data.stats];
                next[i] = { ...next[i], label: e.target.value };
                upd('stats', next);
              }} placeholder="Projects" />
              <button className="cfx-remove-btn" onClick={() => upd('stats', data.stats.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
          <button className="cfx-add-btn" onClick={() => upd('stats', [...(data.stats || []), { value: '0', label: '' }])}>
            + Add stat
          </button>
        </div>
      )}

      {cropSrc && (
        <ImageCropModal
          imageSrc={cropSrc}
          aspectRatio="1:1"
          onComplete={handleCropComplete}
          onCancel={() => setCropSrc(null)}
        />
      )}
    </div>
  );
}

function AboutEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  return (
    <div className="cfx-fields">
      <Input label="Heading" value={data.heading} onChange={(v) => upd('heading', v)} />
      <Textarea label="Body" value={data.body} onChange={(v) => upd('body', v)} rows={6} />
      <Textarea label="Highlight quote (optional)" value={data.highlight} onChange={(v) => upd('highlight', v)} rows={2} />
    </div>
  );
}

function ProjectsEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  const projects = data.projects || [];

  const updateProject = (i, key, val) => {
    const next = projects.map((p, j) => j === i ? { ...p, [key]: val } : p);
    upd('projects', next);
  };

  const addProject = () => {
    upd('projects', [...projects, {
      id: nanoid(6), title: '', status: 'LIVE', description: '', tag: '', highlights: [], tech: [], github: '', demo: '',
    }]);
  };

  const removeProject = (i) => upd('projects', projects.filter((_, j) => j !== i));
  const moveProject = (from, to) => moveItem(projects, (n) => upd('projects', n), from, to);

  return (
    <div className="cfx-fields">
      <Input label="Section heading" value={data.heading} onChange={(v) => upd('heading', v)} />
      <Input label="Subheading" value={data.subheading} onChange={(v) => upd('subheading', v)} />
      {projects.map((proj, i) => (
        <ItemCard
          key={proj.id || i}
          title={proj.title || `Project ${i + 1}`}
          index={i}
          count={projects.length}
          onMove={moveProject}
          onRemove={() => removeProject(i)}
        >
          <Input label="Title" value={proj.title} onChange={(v) => updateProject(i, 'title', v)} />
          <div className="cfx-field">
            <span className="cfx-field-label">Status</span>
            <select value={proj.status || 'LIVE'} onChange={(e) => updateProject(i, 'status', e.target.value)}>
              <option value="LIVE">LIVE</option>
              <option value="ARCHIVED">ARCHIVED</option>
              <option value="IN PROGRESS">IN PROGRESS</option>
            </select>
          </div>
          <Textarea label="Description" value={proj.description} onChange={(v) => updateProject(i, 'description', v)} rows={3} />
          <Input label="Tech tag (e.g. 'React · Supabase')" value={proj.tag} onChange={(v) => updateProject(i, 'tag', v)} />
          <div className="cfx-field">
            <span className="cfx-field-label">Technologies (comma-separated)</span>
            <input
              value={(proj.tech || []).join(', ')}
              onChange={(e) => updateProject(i, 'tech', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
              placeholder="React, TypeScript, Supabase"
            />
          </div>
          <Input label="GitHub URL" value={proj.github} onChange={(v) => updateProject(i, 'github', v)} type="url" />
          <Input label="Live demo URL" value={proj.demo} onChange={(v) => updateProject(i, 'demo', v)} type="url" />
          <div className="cfx-field">
            <span className="cfx-field-label">Key highlights (one per line)</span>
            <textarea
              rows={3}
              value={(proj.highlights || []).join('\n')}
              onChange={(e) => updateProject(i, 'highlights', e.target.value.split('\n').filter(Boolean))}
              placeholder="Complete pipeline from lexer to VM"
            />
          </div>
        </ItemCard>
      ))}
      <button className="cfx-add-btn" onClick={addProject}>+ Add project</button>
    </div>
  );
}

function SkillsEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  const cats = data.categories || [];

  const updateCat = (i, key, val) => {
    const next = cats.map((c, j) => j === i ? { ...c, [key]: val } : c);
    upd('categories', next);
  };

  const moveCat = (from, to) => moveItem(cats, (n) => upd('categories', n), from, to);

  return (
    <div className="cfx-fields">
      <Input label="Heading" value={data.heading} onChange={(v) => upd('heading', v)} />
      {cats.map((cat, i) => (
        <ItemCard
          key={i}
          title={cat.label || `Category ${i + 1}`}
          index={i}
          count={cats.length}
          onMove={moveCat}
          onRemove={() => upd('categories', cats.filter((_, j) => j !== i))}
        >
          <Input label="Category label" value={cat.label} onChange={(v) => updateCat(i, 'label', v)} />
          <div className="cfx-field">
            <span className="cfx-field-label">Skills (comma-separated)</span>
            <input
              value={(cat.items || []).join(', ')}
              onChange={(e) => updateCat(i, 'items', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
              placeholder="React, TypeScript, Node.js"
            />
          </div>
        </ItemCard>
      ))}
      <button className="cfx-add-btn" onClick={() => upd('categories', [...cats, { label: '', items: [] }])}>
        + Add category
      </button>
    </div>
  );
}

function StatsEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  const stats = data.stats || [];
  return (
    <div className="cfx-fields">
      {stats.map((s, i) => (
        <div key={i} className="cfx-row">
          <input value={s.value} placeholder="5" onChange={(e) => {
            const next = [...stats]; next[i] = { ...next[i], value: e.target.value }; upd('stats', next);
          }} />
          <input value={s.label} placeholder="Projects" onChange={(e) => {
            const next = [...stats]; next[i] = { ...next[i], label: e.target.value }; upd('stats', next);
          }} />
          <button className="cfx-remove-btn" onClick={() => upd('stats', stats.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      <button className="cfx-add-btn" onClick={() => upd('stats', [...stats, { value: '0', label: '' }])}>+ Add stat</button>
    </div>
  );
}

function BooksEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  const books = data.books || [];
  const updateBook = (i, key, val) => {
    upd('books', books.map((b, j) => j === i ? { ...b, [key]: val } : b));
  };
  const moveBook = (from, to) => moveItem(books, (n) => upd('books', n), from, to);
  return (
    <div className="cfx-fields">
      <Input label="Heading" value={data.heading} onChange={(v) => upd('heading', v)} />
      <Input label="Subheading" value={data.subheading} onChange={(v) => upd('subheading', v)} />
      {books.map((book, i) => (
        <ItemCard
          key={book.id || i}
          title={book.title || `Book ${i + 1}`}
          index={i}
          count={books.length}
          onMove={moveBook}
          onRemove={() => upd('books', books.filter((_, j) => j !== i))}
        >
          <Input label="Title" value={book.title} onChange={(v) => updateBook(i, 'title', v)} />
          <Input label="Subtitle" value={book.subtitle} onChange={(v) => updateBook(i, 'subtitle', v)} />
          <Input label="Genre" value={book.genre} onChange={(v) => updateBook(i, 'genre', v)} />
          <Input label="Pages" value={book.pages} onChange={(v) => updateBook(i, 'pages', v)} />
          <Input label="URL (Amazon / Gumroad)" value={book.url} onChange={(v) => updateBook(i, 'url', v)} type="url" />
        </ItemCard>
      ))}
      <button className="cfx-add-btn" onClick={() => upd('books', [...books, { id: nanoid(6), title: '', subtitle: '', genre: '', pages: '', url: '' }])}>
        + Add book
      </button>
    </div>
  );
}

function ResearchEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  const papers = data.papers || [];
  const updatePaper = (i, key, val) => {
    upd('papers', papers.map((p, j) => j === i ? { ...p, [key]: val } : p));
  };
  const movePaper = (from, to) => moveItem(papers, (n) => upd('papers', n), from, to);
  return (
    <div className="cfx-fields">
      <Input label="Heading" value={data.heading} onChange={(v) => upd('heading', v)} />
      {papers.map((paper, i) => (
        <ItemCard
          key={paper.id || i}
          title={paper.title ? paper.title.slice(0, 40) + '…' : `Paper ${i + 1}`}
          index={i}
          count={papers.length}
          onMove={movePaper}
          onRemove={() => upd('papers', papers.filter((_, j) => j !== i))}
        >
          <Textarea label="Title" value={paper.title} onChange={(v) => updatePaper(i, 'title', v)} rows={2} />
          <Input label="Venue" value={paper.venue} onChange={(v) => updatePaper(i, 'venue', v)} placeholder="Zenodo Open Access" />
          <Input label="Type" value={paper.type} onChange={(v) => updatePaper(i, 'type', v)} placeholder="Conceptual Research" />
          <Input label="URL" value={paper.url} onChange={(v) => updatePaper(i, 'url', v)} type="url" />
        </ItemCard>
      ))}
      <button className="cfx-add-btn" onClick={() => upd('papers', [...papers, { id: nanoid(6), title: '', venue: '', type: '', url: '' }])}>
        + Add paper
      </button>
    </div>
  );
}

function ContactEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  const links = data.links || [];
  return (
    <div className="cfx-fields">
      <Input label="Heading" value={data.heading} onChange={(v) => upd('heading', v)} />
      <Textarea label="Body" value={data.body} onChange={(v) => upd('body', v)} rows={3} />
      <Input label="Email" type="email" value={data.email} onChange={(v) => upd('email', v)} />
      <div className="cfx-subgroup">
        <p className="cfx-subgroup-label">Social links</p>
        {links.map((link, i) => (
          <div key={i} className="cfx-row">
            <input value={link.label} placeholder="GitHub" onChange={(e) => {
              const next = [...links]; next[i] = { ...next[i], label: e.target.value }; upd('links', next);
            }} />
            <input value={link.url} placeholder="https://..." onChange={(e) => {
              const next = [...links]; next[i] = { ...next[i], url: e.target.value }; upd('links', next);
            }} />
            <button className="cfx-remove-btn" onClick={() => upd('links', links.filter((_, j) => j !== i))}>×</button>
          </div>
        ))}
        <button className="cfx-add-btn" onClick={() => upd('links', [...links, { label: '', url: '' }])}>+ Add link</button>
      </div>
    </div>
  );
}

function QuoteEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  return (
    <div className="cfx-fields">
      <Textarea label="Quote text" value={data.text} onChange={(v) => upd('text', v)} rows={3} />
      <Input label="Attribution" value={data.attribution} onChange={(v) => upd('attribution', v)} placeholder="Your name" />
    </div>
  );
}

function TimelineEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  const items = data.items || [];
  const moveItemRow = (from, to) => moveItem(items, (n) => upd('items', n), from, to);
  return (
    <div className="cfx-fields">
      <Input label="Heading" value={data.heading} onChange={(v) => upd('heading', v)} />
      {items.map((item, i) => (
        <ItemCard
          key={i}
          title={item.title || `Item ${i + 1}`}
          index={i}
          count={items.length}
          onMove={moveItemRow}
          onRemove={() => upd('items', items.filter((_, j) => j !== i))}
        >
          <Input label="Year / Date" value={item.year} onChange={(v) => {
            const next = [...items]; next[i] = { ...next[i], year: v }; upd('items', next);
          }} placeholder="2024" />
          <Input label="Title" value={item.title} onChange={(v) => {
            const next = [...items]; next[i] = { ...next[i], title: v }; upd('items', next);
          }} />
          <Textarea label="Description" value={item.description} onChange={(v) => {
            const next = [...items]; next[i] = { ...next[i], description: v }; upd('items', next);
          }} rows={2} />
        </ItemCard>
      ))}
      <button className="cfx-add-btn" onClick={() => upd('items', [...items, { year: '', title: '', description: '' }])}>+ Add item</button>
    </div>
  );
}

function CustomTextEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  return (
    <div className="cfx-fields">
      <Input label="Heading (optional)" value={data.heading} onChange={(v) => upd('heading', v)} />
      <Textarea label="Body" value={data.body} onChange={(v) => upd('body', v)} rows={6} />
    </div>
  );
}

function TestimonialsEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  const items = data.items || [];
  const updateItem = (i, key, val) =>
    upd('items', items.map((it, j) => j === i ? { ...it, [key]: val } : it));
  const moveTestimonial = (from, to) => moveItem(items, (n) => upd('items', n), from, to);

  return (
    <div className="cfx-fields">
      <Input label="Heading" value={data.heading} onChange={(v) => upd('heading', v)} />
      {items.map((item, i) => (
        <ItemCard
          key={i}
          title={item.author || `Testimonial ${i + 1}`}
          index={i}
          count={items.length}
          onMove={moveTestimonial}
          onRemove={() => upd('items', items.filter((_, j) => j !== i))}
        >
          <Input label="Author name" value={item.author} onChange={(v) => updateItem(i, 'author', v)} />
          <Input label="Role / Company" value={item.role} onChange={(v) => updateItem(i, 'role', v)} />
          <Textarea label="Quote" value={item.quote} onChange={(v) => updateItem(i, 'quote', v)} rows={3} />
        </ItemCard>
      ))}
      <button className="cfx-add-btn"
        onClick={() => upd('items', [...items, { author: '', role: '', quote: '' }])}>
        + Add testimonial
      </button>
    </div>
  );
}

function ContactFormEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  return (
    <div className="cfx-fields">
      <Input label="Heading" value={data.heading} onChange={(v) => upd('heading', v)} />
      <Input label="Button label" value={data.buttonLabel} onChange={(v) => upd('buttonLabel', v)} placeholder="Send message" />
    </div>
  );
}

function BlogEditor({ data, onChange }) {
  const upd = (key, val) => onChange({ ...data, [key]: val });
  const entries = data.entries || [];
  const updateEntry = (i, key, val) =>
    upd('entries', entries.map((e, j) => j === i ? { ...e, [key]: val } : e));
  const moveEntry = (from, to) => moveItem(entries, (n) => upd('entries', n), from, to);

  return (
    <div className="cfx-fields">
      <Input label="Heading" value={data.heading} onChange={(v) => upd('heading', v)} />
      {entries.map((entry, i) => (
        <ItemCard
          key={i}
          title={entry.title || `Entry ${i + 1}`}
          index={i}
          count={entries.length}
          onMove={moveEntry}
          onRemove={() => upd('entries', entries.filter((_, j) => j !== i))}
        >
          <Input label="Title" value={entry.title} onChange={(v) => updateEntry(i, 'title', v)} />
          <Textarea label="Body" value={entry.body} onChange={(v) => updateEntry(i, 'body', v)} rows={6} />
          <Input label="Image URL (optional)" value={entry.imageUrl}
                 onChange={(v) => updateEntry(i, 'imageUrl', v)} type="url" />
        </ItemCard>
      ))}
      <button className="cfx-add-btn"
        onClick={() => upd('entries', [...entries, { title: '', body: '', imageUrl: '' }])}>
        + Add entry
      </button>
    </div>
  );
}

function getEditor(type) {
  const map = {
    [BLOCK_TYPES.HERO]: HeroEditor,
    [BLOCK_TYPES.ABOUT]: AboutEditor,
    [BLOCK_TYPES.PROJECTS]: ProjectsEditor,
    [BLOCK_TYPES.SKILLS]: SkillsEditor,
    [BLOCK_TYPES.STATS]: StatsEditor,
    [BLOCK_TYPES.BOOKS]: BooksEditor,
    [BLOCK_TYPES.RESEARCH]: ResearchEditor,
    [BLOCK_TYPES.CONTACT]: ContactEditor,
    [BLOCK_TYPES.QUOTE]: QuoteEditor,
    [BLOCK_TYPES.TIMELINE]: TimelineEditor,
    [BLOCK_TYPES.CUSTOM_TEXT]: CustomTextEditor,
    [BLOCK_TYPES.TESTIMONIALS]: TestimonialsEditor,
    [BLOCK_TYPES.CONTACT_FORM]: ContactFormEditor,
    [BLOCK_TYPES.BLOG]: BlogEditor,
  };
  return map[type] || null;
}

// ─── Focused block editor (right panel of the builder) ───────────────────────

export default function BlockEditor({ block, onChange, onClose }) {
  if (!block) return null;
  const EditorComponent = getEditor(block.type);

  return (
    <div className="cfx-beditor">
      <div className="cfx-beditor-head">
        <span className="cfx-beditor-icon">{BLOCK_ICONS[block.type]}</span>
        <div className="cfx-beditor-titles">
          <strong className="cfx-beditor-title">{BLOCK_LABELS[block.type] || block.type}</strong>
          <span className="cfx-beditor-sub">Edits apply live to the preview</span>
        </div>
        <button className="cfx-beditor-close" onClick={onClose} title="Close editor">✕</button>
      </div>
      <div className="cfx-beditor-scroll">
        {EditorComponent ? (
          <EditorComponent data={block} onChange={onChange} />
        ) : (
          <div className="cfx-empty">
            <span className="cfx-empty-icon">◍</span>
            <p>This section has no editable fields.</p>
          </div>
        )}
      </div>
    </div>
  );
}
