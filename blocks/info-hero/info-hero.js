import { createOptimizedPicture, loadCSS } from '../../scripts/aem.js';
import { renderHero, readMeta } from '../hero/hero.js';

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
 * loads and decorates the info-hero block: fetches the authored sheet
 * and renders one hero card per row, using the exact same renderHero()
 * markup/classes as the static hero block.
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

  // hero.css defines every class renderHero() produces; load it here so
  // info-hero renders correctly even on pages with no static hero block.
  loadCSS(`${window.hlx.codeBasePath}/blocks/hero/hero.css`);

  data.forEach((row) => {
    const card = document.createElement('div');
    card.className = 'hero';
    card.append(renderHero({
      eyebrow: row.eyebrow,
      title: row.title,
      badge: row.badge,
      meta: readMeta(row.meta),
      description: row.description,
      media: buildMedia(row.image, row.title),
    }));
    block.append(card);
  });
}
