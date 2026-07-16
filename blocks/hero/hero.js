const iconCache = new Map();
function loadIcon(name) {
  if (!iconCache.has(name)) {
    iconCache.set(name, fetch(`${window.hlx.codeBasePath}/icons/${name}.svg`)
      .then((resp) => (resp.ok ? resp.text() : ''))
      .catch(() => ''));
  }
  return iconCache.get(name);
}

/** Pull plain text out of an authored cell. */
const cellText = (cell) => (cell ? cell.textContent.trim() : '');

/** Pulls a leading `:icon-name:` authoring token (aem.live's icon convention) off a pill. */
function parseIconToken(part) {
  const match = part.match(/^:([a-z0-9-]+):\s*/i);
  if (!match) return { icon: null, text: part };
  return { icon: match[1], text: part.slice(match[0].length).trim() };
}

/** Splits plain meta text into pill items. */
function parseMetaText(value) {
  const parts = value.split(/[•|,]/).map((s) => s.trim()).filter(Boolean);
  return parts.map(parseIconToken).filter((item) => item.text || item.icon);
}

/**
 * A `:icon-name:` token authored in page content is converted server-side,
 * ahead of block decoration, into an already-decorated
 * `<img data-icon-name="…">` (see decorateIcons() in aem.js). This pulls
 * that icon name back out of a meta `<li>` (its own alt text is empty, so
 * it doesn't pollute textContent).
 */
function extractListItem(li) {
  const iconImg = li.querySelector('img[data-icon-name]');
  return { icon: iconImg ? iconImg.dataset.iconName : null, text: li.textContent.trim() };
}

/**
 * Same idea as extractListItem, but for a meta cell authored as inline
 * text/icons rather than an authored bullet list — walks child nodes so an
 * icon can be paired with the pill text that follows it.
 */
function collectInlineMetaItems(source) {
  const tokens = [];
  const walk = (node) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        if (child.textContent) tokens.push({ text: child.textContent });
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        if (child.tagName === 'IMG' && child.dataset.iconName) {
          tokens.push({ icon: child.dataset.iconName });
        } else {
          walk(child);
        }
      }
    });
  };
  walk(source);

  const items = [];
  let current = null;
  tokens.forEach((token) => {
    if (token.icon) {
      current = { icon: token.icon, text: '' };
      items.push(current);
      return;
    }
    token.text.split(/[•|,]/).forEach((segment, i) => {
      if (i > 0 || !current) {
        current = { icon: null, text: '' };
        items.push(current);
      }
      current.text += segment;
    });
  });

  return items
    .map((item) => ({ icon: item.icon, text: item.text.trim() }))
    .filter((item) => item.text || item.icon);
}

export function readMeta(source) {
  if (!source) return [];
  if (typeof source === 'string') return parseMetaText(source);

  const items = [...source.querySelectorAll('li')];
  if (items.length) return items.map(extractListItem).filter((item) => item.text || item.icon);

  return collectInlineMetaItems(source);
}

export function renderHero({
  eyebrow = '', title = '', badge = '', meta = [], description = '', media = null,
} = {}) {
  const fragment = document.createDocumentFragment();

  if (media) {
    const bg = document.createElement('div');
    bg.className = 'hero-bg';
    bg.append(media);
    fragment.append(bg);
  }

  const layout = document.createElement('div');
  layout.className = 'hero-layout';
  fragment.append(layout);

  const text = document.createElement('div');
  text.className = 'hero-text';
  layout.append(text);

  if (eyebrow) {
    const p = document.createElement('p');
    p.className = 'hero-eyebrow';
    p.textContent = eyebrow;
    text.append(p);
  }

  if (title || badge) {
    const headline = document.createElement('div');
    headline.className = 'hero-headline';

    if (title) {
      const h1 = document.createElement('h1');
      h1.className = 'hero-title';
      h1.textContent = title;
      headline.append(h1);
    }
    if (badge) {
      const span = document.createElement('span');
      span.className = 'hero-badge';
      span.textContent = badge;
      headline.append(span);
    }
    text.append(headline);
  }

  if (meta.length) {
    const ul = document.createElement('ul');
    ul.className = 'hero-meta';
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
    p.className = 'hero-description';
    p.textContent = description;
    text.append(p);
  }

  return fragment;
}

function primeLcp(picture) {
  if (!picture) return;
  const img = picture.querySelector('img') || picture;
  img.setAttribute('loading', 'eager');
  img.setAttribute('fetchpriority', 'high');
}

function isAutoBlocked(block) {
  return block.children.length === 1
    && !!block.querySelector('h1')
    && !!block.querySelector('picture');
}

export default function decorate(block) {
  if (isAutoBlocked(block)) {
    const picture = block.querySelector('picture');
    primeLcp(picture);
    const hero = renderHero({
      title: block.querySelector('h1').textContent.trim(),
      media: picture,
    });
    block.textContent = '';
    block.append(hero);
    return;
  }

  const rows = [...block.children].map((row) => row.firstElementChild);
  const [eyebrow, title, badge, meta, description, image] = rows;

  const picture = image ? image.querySelector('picture, img') : null;
  primeLcp(picture);

  const hero = renderHero({
    eyebrow: cellText(eyebrow),
    title: cellText(title),
    badge: cellText(badge),
    meta: readMeta(meta),
    description: cellText(description),
    media: picture,
  });

  block.textContent = '';
  block.append(hero);
}
