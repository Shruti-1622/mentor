import { createOptimizedPicture } from '../../scripts/aem.js';

/*
 * Standalone copy of the markup-building logic in blocks/hero/hero.js,
 * renamed and scoped to this file so info-hero has no import-time
 * dependency on the hero block. Keep the generated classnames in sync
 * with hero.js by hand if that block's markup ever changes — info-hero.css
 * targets the same classnames (scoped under .info-hero).
 */
const INFO_HERO_COHORT_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <circle cx="8.5" cy="8" r="3.1" />
  <circle cx="16.5" cy="9.2" r="2.4" />
  <path d="M2.6 18.4c0-3 2.6-4.9 5.9-4.9s5.9 1.9 5.9 4.9" />
  <path d="M15.4 13.8c2.9.1 5 1.9 5 4.6" />
</svg>`;

/**
 * The author places only a path (plain text or a link) in the block,
 * e.g. "/hero-data". That path is a da.live sheet, which EDS exposes
 * as JSON at `<path>.json` once previewed/published.
 * @param {Element} block The info-hero block element
 * @returns {string|null} Absolute sheet JSON URL, or null if none authored
 */
function readSheetUrl(block) {
  const link = block.querySelector('a[href]');
  const raw = link ? link.getAttribute('href') : block.textContent.trim();
  if (!raw) return null;
  const path = raw.replace(/\.json$/, '');
  return `${path}.json`;
}

/**
 * Splits a sheet row's plain-text meta field into pill items.
 * @param {string} value Raw meta text from the sheet row
 * @returns {string[]}
 */
function parseMeta(value) {
  if (!value) return [];
  return value.split(/[•|,]/).map((part) => part.trim()).filter(Boolean);
}

/**
 * Builds media from a sheet row's image URL. EDS-hosted images (relative
 * paths, or absolute URLs on this same origin) go through the normal
 * optimization pipeline. External URLs are rendered as-is instead: EDS's
 * optimization rewrites the query string to request specific widths/
 * formats, which would strip any auth token or signed query params an
 * external URL depends on (e.g. a protected asset link).
 * @param {string} src Image URL from the sheet
 * @param {string} alt Alt text
 * @returns {Element|null}
 */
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

/**
 * Builds one hero-card fragment, mirroring the markup/classnames produced
 * by hero.js's renderHero().
 * @param {Object} data
 * @param {string} [data.eyebrow]
 * @param {string} [data.title]
 * @param {string} [data.badge]
 * @param {string[]} [data.meta]
 * @param {string} [data.description]
 * @param {Element|null} [data.media]
 * @returns {DocumentFragment}
 */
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
    meta.forEach((item, i) => {
      const li = document.createElement('li');
      if (i === 0) li.innerHTML = INFO_HERO_COHORT_ICON;
      li.append(document.createTextNode(item));
      ul.append(li);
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

/**
 * loads and decorates the info-hero block: fetches the authored sheet
 * and renders one hero card per row.
 * @param {Element} block The info-hero block element
 */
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
