import { createOptimizedPicture } from '../../scripts/aem.js';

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
  headingRow?.classList.add('hero-heading');
  badgeRow?.classList.add('hero-badge');
  metaRow?.classList.add('hero-meta');
  descriptionRow?.classList.add('hero-description');
}
