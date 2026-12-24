// Runs inside the page. Must stay self-contained: Playwright serialises this function.

export function domChecks() {
  const found = {};
  const add = (id, evidence) => (found[id] ??= []).push(String(evidence).replace(/\s+/g, ' ').trim().slice(0, 110));
  const all = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('svg, script, style, noscript, template') && !e.parentElement.closest('[role="img"]')); // what is inside an image is a picture, not interface
  const style = new Map(all.map((e) => [e, getComputedStyle(e)]));
  const box = new Map(all.map((e) => [e, e.getBoundingClientRect()]));
  const visible = (e) => {
    const r = box.get(e);
    const s = style.get(e);
    // checkVisibility is false for content inside a closed <details>, which still has a size
    return r && r.width > 1 && r.height > 1 && e.checkVisibility?.() !== false && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.02;
  };
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}${typeof e.className === 'string' && e.className ? `.${e.className.trim().split(/\s+/)[0]}` : ''}`;
  const text = (e) => (e.innerText ?? e.textContent ?? '').trim();
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
  const shown = all.filter(visible);
  const vh = innerHeight;

  // Colour parsing through a canvas handles oklch(), color-mix() and named colours alike.
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  const rgba = (value) => {
    if (!cache.has(value)) {
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = '#000';
      pen.fillStyle = value;
      pen.fillRect(0, 0, 1, 1);
      const d = pen.getImageData(0, 0, 1, 1).data;
      cache.set(value, [d[0], d[1], d[2], d[3] / 255]);
    }
    return cache.get(value);
  };
  const lum = ([r, g, b]) => [r, g, b].map((v) => ((v /= 255), v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  /** Solid colour behind an element, or null when an image, gradient or overlapping layer makes it unknowable from styles. */
  const ground = (e) => {
    const layers = [];
    for (let n = e; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage !== 'none' || s.mixBlendMode !== 'normal' || s.backdropFilter !== 'none') return null;
      const c = rgba(s.backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] >= 0.999) break;
      if (n !== e && ['absolute', 'fixed'].includes(s.position) && c[3] < 0.999) return null;
      if (n === document.documentElement && c[3] < 0.999) layers.push([255, 255, 255, 1]);
    }
    if (e.closest('[data-over-image]')) return null;
    // A picture placed behind the text by position is not one of its parents. Only what is on screen can be asked.
    const r = box.get(e);
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    if (x > 0 && y > 0 && x < innerWidth && y < innerHeight) {
      const stack = document.elementsFromPoint(x, y);
      const at = stack.indexOf(e);
      for (const n of at < 0 ? stack : stack.slice(at + 1)) {
        if (n.contains(e)) {
          if (rgba(getComputedStyle(n).backgroundColor)[3] >= 0.999) break;
        } else if (!e.contains(n) && (n.matches('img, video, canvas, svg, picture') || getComputedStyle(n).backgroundImage !== 'none')) return null;
      }
    }
    return layers.reverse().reduce((under, top) => over(top, under), [255, 255, 255, 1]);
  };

  // --- contrast and reading
  const uncertain = [];
  for (const e of shown) {
    const t = own(e);
    if (!t || e.closest('[aria-hidden="true"], [disabled], [aria-disabled="true"]')) continue;
    const s = style.get(e);
    const size = parseFloat(s.fontSize);
    const under = ground(e);
    if (!under) {
      uncertain.push(name(e));
      continue;
    }
    const front = over(rgba(s.color), under);
    const [hi, lo] = [lum(front), lum(under)].sort((a, b) => b - a);
    const ratio = (hi + 0.05) / (lo + 0.05);
    const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) add('dom:contrast', `${name(e)} "${t.slice(0, 30)}" ${ratio.toFixed(2)}:1`);
  }
  for (const p of shown.filter((e) => e.tagName === 'P' && text(e).length > 140)) {
    const s = style.get(p);
    const lines = box.get(p).height / (parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.4);
    const perLine = text(p).length / Math.max(1, Math.round(lines));
    if (perLine > 85) add('dom:measure', `${name(p)} about ${Math.round(perLine)} characters per line`);
    if (s.textAlign === 'center' && lines > 3.4) add('dom:centred-text', `${name(p)} ${Math.round(lines)} centred lines`);
  }
  const headings = shown.filter((e) => /^H[1-6]$/.test(e.tagName));
  for (const h of headings) {
    const s = style.get(h);
    const lh = parseFloat(s.lineHeight) / parseFloat(s.fontSize);
    if (lh < 0.9 && box.get(h).height > parseFloat(s.fontSize) * 1.7 && s.textTransform !== 'uppercase' && /[gjpqy]/.test(text(h))) add('dom:line-collision', `${name(h)} line-height ${lh.toFixed(2)}`);
    const accents = [...h.children].filter((c) => ['EM', 'SPAN', 'I', 'STRONG', 'MARK'].includes(c.tagName) && text(c) && text(c).length < text(h).length * 0.6 && !c.hasAttribute('data-uf'));
    if (accents.length === 1 && style.get(accents[0])) {
      const a = style.get(accents[0]);
      if (a.color !== s.color || (a.fontStyle !== s.fontStyle && a.fontStyle === 'italic')) add('dom:accent-word', `"${text(accents[0])}" in "${text(h).slice(0, 40)}"`);
    }
    const before = h.previousElementSibling;
    if (before && visible(before)) {
      const b = style.get(before);
      const label = text(before);
      if (b && label && label.length < 40 && parseFloat(b.fontSize) < parseFloat(s.fontSize) * 0.6 && (b.textTransform === 'uppercase' || parseFloat(b.letterSpacing) > 0.6) && !before.querySelector('time') && before.tagName !== 'TIME') add('dom:eyebrow', `"${label}" above "${text(h).slice(0, 30)}"`);
    }
  }
  if ((found['dom:eyebrow'] ?? []).length < 2) delete found['dom:eyebrow'];
  const sizes = new Set(shown.filter((e) => own(e)).map((e) => Math.round(parseFloat(style.get(e).fontSize))));
  const body = parseFloat(getComputedStyle(document.body).fontSize);
  if (sizes.size) {
    const max = Math.max(...sizes);
    if (sizes.size > 12) add('dom:type-scale', `${sizes.size} different text sizes`);
    else if (max / body < 1.5) add('dom:type-scale', `largest text is only ${(max / body).toFixed(1)}x body`);
  }

  // --- boxes
  const isCard = (e) => {
    const s = style.get(e);
    const r = box.get(e);
    return visible(e) && r.width > 120 && r.height > 60 && r.width < innerWidth * 0.95 && parseFloat(s.borderTopLeftRadius) >= 6 && parseFloat(s.paddingTop) >= 8 && (parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none') && !['BUTTON', 'INPUT', 'A', 'TEXTAREA', 'SELECT', 'DIALOG'].includes(e.tagName) && !e.matches('[draggable="true"], [role="option"], [role="dialog"]');
  };
  const cards = shown.filter(isCard);
  for (const c of cards) if (cards.some((o) => o !== c && o.contains(c))) add('dom:nested-cards', name(c));
  const blocks = shown.filter((e) => ['ARTICLE', 'LI', 'SECTION', 'FIGURE'].includes(e.tagName));
  if (cards.length >= 6 && cards.length / Math.max(1, blocks.length + cards.length) > 0.6) add('dom:card-density', `${cards.length} card-like boxes among ${blocks.length} content blocks`);
  for (const parent of shown) {
    const kids = [...parent.children].filter(visible);
    if (kids.length !== 3) continue;
    const rects = kids.map((k) => box.get(k));
    const equal = rects.every((r) => Math.abs(r.width - rects[0].width) < 3 && Math.abs(r.top - rects[0].top) < 3) && rects[0].width > 160;
    if (equal && kids.every((k) => k.querySelector('h2,h3,h4') && k.querySelector('p') && k.querySelector('svg,img,kubai-icon'))) add('dom:equal-triplet', name(parent));
  }
  const tiles = shown.filter((e) => {
    const r = box.get(e);
    const s = style.get(e);
    return r.width >= 28 && r.width <= 88 && Math.abs(r.width - r.height) < 3 && parseFloat(s.borderTopLeftRadius) >= 6 && rgba(s.backgroundColor)[3] > 0.02 && e.children.length === 1 && e.querySelector('svg') && !e.closest('button, a, [role="button"], label, nav') && (e.nextElementSibling?.matches('h2,h3,h4') || e.parentElement.querySelector('h2,h3,h4'));
  });
  if (tiles.length >= 3) add('dom:icon-tile', `${tiles.length} icon tiles beside headings`);

  // --- first viewport and page structure
  const h1 = document.querySelector('h1');
  if (h1 && visible(h1) && box.get(h1)) {
    const hero = h1.closest('section, header, main > div') ?? h1.parentElement;
    const p = hero.querySelector('p');
    const buttons = [...hero.querySelectorAll('a, button')].filter((b) => box.has(b) && visible(b) && !b.closest('nav'));
    const beside = buttons.length >= 2 && Math.abs(box.get(buttons[0]).top - box.get(buttons[1]).top) < 6;
    const r = box.get(h1);
    if (style.get(h1).textAlign === 'center' && p && style.get(p)?.textAlign === 'center' && beside && Math.abs(r.left + r.width / 2 - innerWidth / 2) < 40) add('dom:centred-hero', `"${text(h1).slice(0, 50)}"`);
  }
  const inFirst = shown.filter((e) => box.get(e).top + scrollY < vh && box.get(e).bottom + scrollY > 0);
  const firstWords = inFirst.map(own).join(' ').split(/\s+/).filter(Boolean).length;
  if (firstWords < 12 && !inFirst.some((e) => ['IMG', 'VIDEO', 'CANVAS', 'PICTURE', 'INPUT'].includes(e.tagName) || style.get(e).backgroundImage.includes('url(')) && !document.querySelector('svg')) add('dom:empty-hero', `${firstWords} words and no imagery in the first viewport`);
  const order = [...document.querySelectorAll('main section, body > section, main > div')].map((s) => `${s.id} ${s.className} ${s.querySelector('h2,h3')?.textContent ?? ''}`.toLowerCase());
  const pattern = [/hero|intro/, /logo|trusted|brands/, /feature|benefit/, /testimonial|loved|customers say/, /pricing|plans/, /faq|questions/, /cta|get started|ready to/];
  let cursor = 0;
  for (const s of order) {
    const k = pattern.findIndex((re, i) => i >= cursor && re.test(s));
    if (k >= 0) cursor = k + 1, (found.__order ??= []).push(k);
  }
  if ((found.__order ?? []).length >= 5) add('dom:section-order', `${found.__order.length} of 7 template sections in template order`);
  delete found.__order;

  // --- decoration
  for (const e of shown) {
    const s = style.get(e);
    const r = box.get(e);
    if (['absolute', 'fixed'].includes(s.position) && !text(e) && !e.children.length && r.width > 120 && r.height > 120 && (/%.*%.*%/.test(s.borderRadius) || (s.borderTopLeftRadius === '50%' && s.filter.includes('blur')))) add('dom:blob', name(e));
    if (s.position === 'absolute' && r.width < 240 && r.height < 90 && r.height > 20 && parseFloat(s.borderTopLeftRadius) >= 10 && (s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) > 0) && text(e) && text(e).length < 40 && !e.closest('button, a, [role="tooltip"], [role="status"], label') && e.parentElement?.querySelector('img')) add('dom:floating-badge', `"${text(e)}"`);
    if (e.children.length === 3 && r.height < 40 && [...e.children].every((c) => box.get(c) && box.get(c).width <= 16 && box.get(c).width >= 6 && Math.abs(box.get(c).width - box.get(c).height) < 2 && style.get(c).borderTopLeftRadius !== '0px' && !text(c))) add('dom:fake-window', name(e.parentElement ?? e));
  }
  for (const e of document.querySelectorAll('[class*="terminal" i]')) if (visible(e) && !e.querySelector('input, textarea, button') && /[$>]\s/.test(text(e))) add('dom:fake-terminal', name(e));
  const numbered = shown.filter((e) => /^0\d\.?$/.test(own(e)) && !e.closest('ol, time, table, [data-sequence]'));
  if (numbered.length >= 3) add('dom:fake-numbers', numbered.map(own).join(' '));
  const dotted = shown.filter((e) => (own(e).match(/ [·•] /g) ?? []).length >= 2);
  if (dotted.length >= 2) dotted.forEach((e) => add('dom:middot', own(e)));
  const arrows = shown.filter((e) => ['A', 'BUTTON'].includes(e.tagName) && /[→↗➔➜]\s*$/.test(text(e)));
  if (arrows.length >= 3) add('dom:arrow-suffix', `${arrows.length} links end in an arrow`);
  for (const e of shown.filter((x) => x.matches('button, a[href], [role="button"], input:not([type="hidden"]), select, textarea'))) {
    const label = e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.getAttribute('title') || text(e) || e.querySelector('img[alt]:not([alt=""]), svg title')?.textContent || e.querySelector('img[alt]')?.alt || (e.labels?.length ? e.labels[0].textContent : '') || (e.type === 'submit' ? e.value : '');
    if (!String(label).trim()) add('dom:unnamed-control', name(e));
  }
  const stuck = shown.filter((e) => ['fixed', 'sticky'].includes(style.get(e).position) && box.get(e).width > innerWidth * 0.6 && box.get(e).height > 24 && box.get(e).height < vh * 0.4 && box.get(e).top < vh && box.get(e).bottom > 0 && style.get(e).pointerEvents !== 'none');
  if (innerWidth < 600 && stuck.length > 2) add('dom:sticky-stack', stuck.map(name).join(', '));

  return { findings: found, unverifiedContrast: [...new Set(uncertain)].slice(0, 20), sizes: sizes.size };
}

/** Layout and content integrity, also run inside the page. */
export function integrityChecks() {
  const issues = [];
  const w = document.documentElement.clientWidth;
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}${typeof e.className === 'string' && e.className ? `.${e.className.trim().split(/\s+/)[0]}` : ''}`;
  if (document.documentElement.scrollWidth > w + 1) {
    const culprits = [...document.body.querySelectorAll('*')]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        if (r.right <= w + 1 || !r.width) return false;
        for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return false;
        return true;
      })
      .slice(0, 4)
      .map(name);
    issues.push({ check: 'horizontal-overflow', detail: `page is ${document.documentElement.scrollWidth}px wide in a ${w}px viewport`, elements: culprits });
  }
  for (const img of document.images) {
    if (img.complete && !img.naturalWidth && (img.currentSrc || img.src)) issues.push({ check: 'broken-image', detail: img.currentSrc || img.src });
    if (!img.hasAttribute('alt')) issues.push({ check: 'missing-alt', detail: img.currentSrc || img.src });
    if (img.loading === 'lazy' && !img.closest('[style*="aspect"]') && !(img.hasAttribute('width') && img.hasAttribute('height')) && getComputedStyle(img).aspectRatio === 'auto' && getComputedStyle(img).position !== 'absolute') issues.push({ check: 'image-without-dimensions', detail: img.currentSrc || img.src });
  }
  for (const e of document.querySelectorAll('h1,h2,h3,h4,p,a,button,li,label,td,th')) {
    const s = getComputedStyle(e);
    if (!e.innerText?.trim() || s.visibility === 'hidden' || e.closest('[aria-hidden="true"], [data-allow-clip]')) continue;
    if (e.clientWidth > 1 && s.overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 2 && s.textOverflow !== 'ellipsis' && !e.querySelector('[data-uf]')) issues.push({ check: 'clipped-text', detail: `${name(e)} "${e.innerText.trim().slice(0, 40)}"` });
  }
  const drawn = (node) => {
    // measures the text, so a heading with display: contents counts as well
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getClientRects().length > 0 && getComputedStyle(node).visibility !== 'hidden';
  };
  const levels = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(drawn).map((h) => Number(h.tagName[1]));
  const h1s = levels.filter((l) => l === 1).length;
  if (h1s !== 1) issues.push({ check: 'heading-structure', detail: `${h1s} visible h1 elements` });
  for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i - 1] + 1) issues.push({ check: 'heading-structure', detail: `h${levels[i - 1]} is followed by h${levels[i]}` });
  if (!document.documentElement.lang) issues.push({ check: 'missing-lang', detail: 'html has no lang attribute' });
  if (!document.querySelector('main, [role="main"]')) issues.push({ check: 'missing-main', detail: 'no main landmark' });
  if (!document.title.trim()) issues.push({ check: 'missing-title', detail: 'document has no title' });
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
  const twice = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  if (twice.length) issues.push({ check: 'duplicate-id', detail: twice.slice(0, 5).join(', ') });
  for (const a of document.querySelectorAll('a[href^="#"]')) {
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    if (id && !document.getElementById(id) && id !== 'top') issues.push({ check: 'broken-anchor', detail: `#${id}` });
    if (a.getAttribute('href') === '#') issues.push({ check: 'empty-link', detail: a.textContent.trim().slice(0, 40) });
  }
  return issues;
}

/** Interactive targets below the WCAG 2.2 AA minimum of 24 by 24 CSS pixels, ignoring links inside sentences. */
export function targetChecks() {
  return [...document.querySelectorAll('a[href], button, input:not([type="hidden"]), select, [role="button"], [role="tab"]')]
    .filter((e) => {
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden' || e.closest('p, li p, [aria-hidden="true"]') || e.matches('.skip-link, .visually-hidden')) return false;
      const label = e.labels?.[0]?.getBoundingClientRect();
      return Math.max(r.width, label?.width ?? 0) < 24 || Math.max(r.height, label?.height ?? 0) < 24;
    })
    .slice(0, 12)
    .map((e) => {
      const r = e.getBoundingClientRect();
      return `${e.tagName.toLowerCase()} "${(e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`;
    });
}
