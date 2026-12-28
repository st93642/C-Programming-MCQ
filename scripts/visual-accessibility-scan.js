// Heuristic checks for solid-color text and interactive element dimensions.
// Gradients, images, opacity and overlapping layers require visual review.
(scope) => {
  const root = scope || document.body;
  const parseColor = value => {
    const match = value.match(/^rgba?\(([^)]+)\)$/);
    if (!match) return null;
    const parts = match[1].split(',').map(Number);
    return parts.length >= 3 && parts.every(Number.isFinite)
      ? [parts[0], parts[1], parts[2], parts[3] ?? 1] : null;
  };
  const blend = (front, back) => [
    ...front.slice(0, 3).map((value, i) => value * front[3] + back[i] * (1 - front[3])), 1
  ];
  const luminance = color => {
    const [r, g, b] = color.slice(0, 3).map(value => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return r * 0.2126 + g * 0.7152 + b * 0.0722;
  };
  const selector = el => {
    if (el.id) return '#' + CSS.escape(el.id);
    const classes = Array.from(el.classList).slice(0, 2).map(c => '.' + CSS.escape(c)).join('');
    return el.tagName.toLowerCase() + classes;
  };
  const styles = new Map();
  const style = el => {
    if (!styles.has(el)) styles.set(el, getComputedStyle(el));
    return styles.get(el);
  };
  const visible = el => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && style(el).visibility === 'visible' &&
      !el.closest('[hidden], [aria-hidden="true"], [inert]');
  };
  const failures = new Map();
  let checked = 0;
  let skipped = 0;
  for (const el of [root, ...root.querySelectorAll('*')]) {
    if (!Array.from(el.childNodes).some(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim())) continue;
    if (!visible(el) || el.closest('script, style, svg, canvas, noscript, :disabled')) continue;
    const own = style(el);
    const foreground = parseColor(own.color);
    let layers = [];
    let complex = !foreground;
    for (let parent = el; parent; parent = parent.parentElement) {
      const s = style(parent);
      if (s.backgroundImage !== 'none' || Number(s.opacity) !== 1 || s.mixBlendMode !== 'normal') complex = true;
      const bg = parseColor(s.backgroundColor);
      if (!bg) { complex = true; break; }
      layers.push(bg);
      if (bg[3] === 1) break;
    }
    if (complex) { skipped++; continue; }
    const bg = layers.reverse().reduce((back, front) => blend(front, back), [255, 255, 255, 1]);
    const fg = blend(foreground, bg);
    const a = luminance(fg), b = luminance(bg);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const size = parseFloat(own.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(own.fontWeight) >= 700);
    checked++;
    if (ratio + 0.001 >= (large ? 3 : 4.5)) continue;
    const key = [selector(el), own.color, bg.slice(0, 3).map(Math.round).join(','), large].join('|');
    const entry = failures.get(key) || { element: selector(el), foreground: own.color,
      background: bg.slice(0, 3).map(Math.round), ratio: +ratio.toFixed(2), minimum: large ? 3 : 4.5,
      text: el.textContent.trim().slice(0, 65), count: 0 };
    entry.count++;
    failures.set(key, entry);
  }
  const targets = [];
  const targetSelector = 'button, input:not([type="hidden"]), select, textarea, a[href], [role="button"]';
  for (const el of [root, ...root.querySelectorAll(targetSelector)].filter(el => el.matches(targetSelector))) {
    if (!visible(el) || el.matches(':disabled') || el.closest('svg')) continue;
    const s = style(el);
    // Links in prose and native checkboxes have different target-size exceptions.
    if ((el.tagName === 'A' && s.display === 'inline') || el.matches('input[type="checkbox"], input[type="radio"]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) {
      targets.push({ element: selector(el), width: Math.round(r.width), height: Math.round(r.height),
        label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 45) });
    }
  }
  return { checked, skipped, contrast: [...failures.values()], smallTargets: targets };
}
