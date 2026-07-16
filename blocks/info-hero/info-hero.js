import { createOptimizedPicture } from '../../scripts/aem.js';

const iconCache = new Map();
function loadIcon(name) {
  if (!iconCache.has(name)) {
    iconCache.set(name, fetch(`${window.hlx.codeBasePath}/icons/${name}.svg`)
      .then((r) => (r.ok ? r.text() : '')).catch(() => ''));
  }
  return iconCache.get(name);
}

// fill in one object per card. meta items can include an icon name from /icons
const CARDS = [
  {
    eyebrow: 'Eyebrow text',
    title: 'Card title',
    badge: 'Badge',
    meta: [{ text: 'Meta one' }, { text: 'Meta two', icon: 'people' }],
    description: 'Card description text.',
    image: 'https://picsum.photos/1200/800',
  },
];

function buildMedia(src, alt) {
  if (!src) return null;
  if (src.startsWith('http')) {
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.alt = alt || '';
    img.src = src;
    return img;
  }
  return createOptimizedPicture(src, alt || '', false, [{ width: '750' }]);
}

function ce(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt) e.textContent = txt;
  return e;
}

function renderCard({
  eyebrow = '', title = '', badge = '', meta = [], description = '', media = null,
} = {}) {
  const fragment = document.createDocumentFragment();

  if (media) {
    const bg = ce('div', 'info-hero-bg');
    bg.append(media);
    fragment.append(bg);
  }

  const text = ce('div', 'info-hero-text');
  if (eyebrow) text.append(ce('p', 'info-hero-eyebrow', eyebrow));

  if (title || badge) {
    const headline = ce('div', 'info-hero-headline');
    if (title) headline.append(ce('h1', 'info-hero-title', title));
    if (badge) headline.append(ce('span', 'info-hero-badge', badge));
    text.append(headline);
  }

  if (meta.length) {
    const ul = ce('ul', 'info-hero-meta');
    meta.forEach((item) => {
      const li = ce('li', null, item.text);
      ul.append(li);
      if (item.icon) loadIcon(item.icon).then((svg) => { if (svg) li.insertAdjacentHTML('afterbegin', svg); });
    });
    text.append(ul);
  }

  if (description) text.append(ce('p', 'info-hero-description', description));

  const layout = ce('div', 'info-hero-layout');
  layout.append(text);
  fragment.append(layout);
  return fragment;
}

export default function decorate(block) {
  block.textContent = '';
  CARDS.forEach((row) => {
    const card = ce('div', 'info-hero-card');
    card.append(renderCard({
      eyebrow: row.eyebrow,
      title: row.title,
      badge: row.badge,
      meta: row.meta || [],
      description: row.description,
      media: buildMedia(row.image, row.title),
    }));
    block.append(card);
  });
}
