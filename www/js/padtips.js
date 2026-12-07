/**
 * Quick, reliable tooltips for the 3D views' control pads (v1237). Asked, of the helm's Drone pad: "there should
 * be tooltips for every item". Every button had a title, but the browser's own tooltip is slow, often stays showing
 * the first button's text as the pointer slides along a row of buttons (it showed "Circle her to starboard" over
 * −), is lost while a held button captures the pointer, and never shows on a touch screen.
 *
 * attachPadTips(pad): each button's title becomes a tip drawn just above it as soon as the pointer is over it (or it
 * has keyboard focus), and on a touch screen while it's held. The title moves to aria-label (kept for screen
 * readers) so the browser's own tooltip doesn't show as well.
 */
let tip = null, owner = null;
function ensure(doc) {
  if (tip && tip.ownerDocument === doc) return tip;
  const st = doc.createElement('style');
  st.textContent = `.padtip { position: fixed; z-index: 2147483000; pointer-events: none; max-width: 260px; padding: 5px 9px; border-radius: 6px;
    background: rgba(8,14,24,0.94); color: #eef3fa; font: 500 13px/1.3 system-ui, sans-serif; box-shadow: 0 2px 8px rgba(0,0,0,0.5); white-space: normal; }
    .padtip[hidden] { display: none; }`;
  doc.head.appendChild(st);
  tip = doc.createElement('div'); tip.className = 'padtip'; tip.hidden = true; tip.setAttribute('role', 'tooltip');
  doc.body.appendChild(tip);
  return tip;
}
function show(b) {
  const t = ensure(b.ownerDocument), text = b.dataset.tip;
  if (!text) return;
  owner = b; t.textContent = text; t.hidden = false;
  const r = b.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight, W = b.ownerDocument.documentElement.clientWidth;
  let x = r.left + r.width / 2 - w / 2, y = r.top - h - 8;
  if (y < 4) y = r.bottom + 8;                      // no room above: below
  if (r.left > W * 0.75 && r.height > 20 && r.width < 90) { x = r.left - w - 8; y = r.top + r.height / 2 - h / 2; }   // a pad at the right edge: to its left
  t.style.left = `${Math.max(4, Math.min(W - w - 4, x))}px`; t.style.top = `${Math.max(4, y)}px`;
}
function hide(b) { if (tip && (!b || owner === b)) { tip.hidden = true; owner = null; } }

export function attachPadTips(pad) {
  const hook = (b) => {
    if (b.dataset.tipHooked) return;
    b.dataset.tipHooked = '1';
    if (b.title) { b.dataset.tip = b.title; if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', b.title); b.removeAttribute('title'); }
    b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') show(b); });
    b.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') hide(b); });
    b.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') show(b); });
    b.addEventListener('pointerup', e => { if (e.pointerType === 'touch') setTimeout(() => hide(b), 900); });
    b.addEventListener('pointercancel', () => hide(b));
    b.addEventListener('focus', () => show(b)); b.addEventListener('blur', () => hide(b));
  };
  pad.querySelectorAll('button[title]').forEach(hook);
  // buttons added later, or a title changed (e.g. a label that flips), are picked up too
  new MutationObserver(() => pad.querySelectorAll('button[title]').forEach(b => {
    if (b.dataset.tipHooked) { b.dataset.tip = b.title; b.setAttribute('aria-label', b.title); b.removeAttribute('title'); if (owner === b) show(b); }
    else hook(b);
  })).observe(pad, { subtree: true, childList: true, attributes: true, attributeFilter: ['title'] });
}
