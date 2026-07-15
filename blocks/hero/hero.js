import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Converts a leading markdown-style '#' paragraph into a real heading.
 * @param {Element} row The row expected to hold the hero heading
 */
function promoteHeading(row) {
  const p = row.querySelector('p');
  if (!p) return;
  const match = p.textContent.trim().match(/^#+\s*(.*)$/);
  const h1 = document.createElement('h1');
  h1.textContent = match ? match[1] : p.textContent.trim();
  p.replaceWith(h1);
}

/**
 * Splits a bullet-separated meta line ("Cohort • Professional • 4 weeks")
 * into a proper list.
 * @param {Element} row The row expected to hold the hero meta line
 */
function buildMetaList(row) {
  const p = row.querySelector('p');
  if (!p) return;
  const items = p.textContent.split('•').map((item) => item.trim()).filter(Boolean);
  const ul = document.createElement('ul');
  ul.className = 'hero-meta-list';
  items.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    ul.append(li);
  });
  p.replaceWith(ul);
}

/**
 * loads and decorates the hero block
 * @param {Element} block The hero block element
 */
export default function decorate(block) {
  const [imageRow, eyebrowRow, headingRow, badgeRow, metaRow, descriptionRow] = [...block.children];

  const img = imageRow?.querySelector('img');
  if (img) {
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, true, [{ width: '2000' }]));
  }
  imageRow?.classList.add('hero-image');

  eyebrowRow?.classList.add('hero-eyebrow');

  if (headingRow) {
    promoteHeading(headingRow);
    headingRow.classList.add('hero-heading');
  }

  badgeRow?.classList.add('hero-badge');

  if (metaRow) {
    buildMetaList(metaRow);
    metaRow.classList.add('hero-meta');
  }

  descriptionRow?.classList.add('hero-description');
}
