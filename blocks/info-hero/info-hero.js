import { createOptimizedPicture } from '../../scripts/aem.js';

const iconCache = new Map();
function loadIcon(name) {
  if (!iconCache.has(name)) {
    iconCache.set(name, fetch(`${window.hlx.codeBasePath}/icons/${name}.svg`)
      .then((resp) => (resp.ok ? resp.text() : ''))
      .catch(() => ''));
  }
  return iconCache.get(name);
}

function readSheetUrl(block) {
  const link = block.querySelector('a[href]');
  const raw = link ? link.getAttribute('href') : block.textContent.trim();
  if (!raw) return null;
  const path = raw.replace(/\.json$/, '');
  return `${path}.json`;
}

function parseIconToken(part) {
  const match = part.match(/^:([a-z0-9-]+):\s*/i);
  if (!match) return { icon: null, text: part };
  return { icon: match[1], text: part.slice(match[0].length).trim() };
}

function parseMeta(value) {
  if (!value) return [];
  const parts = value.split(/[•|,]/).map((part) => part.trim()).filter(Boolean);
  return parts.map(parseIconToken).filter((item) => item.text || item.icon);
}

function buildMedia(src, alt) {
  if (!src) return null;
  const isExternal = /^https?:\/\//i.test(src) && new URL(src).origin !== window.location.origin;
  if (isExternal) {
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.alt = alt || '';
    img.src = src;
    return img;
  }
  return createOptimizedPicture(src, alt || '', false, [{ width: '750' }]);
}

function renderInfoHeroCard({
  eyebrow = '', title = '', badge = '', meta = [], description = '', media = null,
} = {}) {
  const fragment = document.createDocumentFragment();

  if (media) {
    const bg = document.createElement('div');
    bg.className = 'info-hero-bg';
    bg.append(media);
    fragment.append(bg);
  }

  const layout = document.createElement('div');
  layout.className = 'info-hero-layout';
  fragment.append(layout);

  const text = document.createElement('div');
  text.className = 'info-hero-text';
  layout.append(text);

  if (eyebrow) {
    const p = document.createElement('p');
    p.className = 'info-hero-eyebrow';
    p.textContent = eyebrow;
    text.append(p);
  }

  if (title || badge) {
    const headline = document.createElement('div');
    headline.className = 'info-hero-headline';

    if (title) {
      const h1 = document.createElement('h1');
      h1.className = 'info-hero-title';
      h1.textContent = title;
      headline.append(h1);
    }
    if (badge) {
      const span = document.createElement('span');
      span.className = 'info-hero-badge';
      span.textContent = badge;
      headline.append(span);
    }
    text.append(headline);
  }

  if (meta.length) {
    const ul = document.createElement('ul');
    ul.className = 'info-hero-meta';
    meta.forEach((item) => {
      const li = document.createElement('li');
      li.append(document.createTextNode(item.text));
      ul.append(li);
      if (item.icon) {
        loadIcon(item.icon).then((svg) => {
          if (svg) li.insertAdjacentHTML('afterbegin', svg);
        });
      }
    });
    text.append(ul);
  }

  if (description) {
    const p = document.createElement('p');
    p.className = 'info-hero-description';
    p.textContent = description;
    text.append(p);
  }

  return fragment;
}

export default async function decorate(block) {
  const sheetUrl = readSheetUrl(block);
  block.textContent = '';
  if (!sheetUrl) return;

  const resp = await fetch(sheetUrl);
  if (!resp.ok) return;
  const { data } = await resp.json();
  if (!Array.isArray(data) || !data.length) return;

  data.forEach((row) => {
    const card = document.createElement('div');
    card.className = 'info-hero-card';
    card.append(renderInfoHeroCard({
      eyebrow: row.eyebrow,
      title: row.title,
      badge: row.badge,
      meta: parseMeta(row.meta),
      description: row.description,
      media: buildMedia(row.image, row.title),
    }));
    block.append(card);
  });
}
