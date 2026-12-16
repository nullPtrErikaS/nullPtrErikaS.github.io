// Linked selection across three projections of the same 1,128 documents.
(() => {
  // Names for the eight clusters, based on their most distinctive words.
  const TOPICS = ['User needs', 'Layout and mobile', 'Audience and story', 'General data advice', 'Color and type', 'Choosing charts', 'Metrics and KPIs', 'White space'];
  const N = EXPLORER_DATA.length / 7, at = (i, k) => EXPLORER_DATA[i * 7 + k], every = Array.from({ length: N }, (_, i) => i);
  const plots = [...document.querySelectorAll('.plot canvas')], topics = document.getElementById('topics'), status = document.getElementById('picked');
  const ORANGE = getComputedStyle(document.documentElement).getPropertyValue('--orange').trim();
  let picked = new Set(), box = null;

  const buttons = TOPICS.map((t, c) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = t;
    b.addEventListener('click', () => pickTopic(c));
    topics.append(b);
    return b;
  });

  const PAD = 14;
  const pos = (cv, i, p) => [PAD + at(i, p * 2) / 999 * (cv.clientWidth - PAD * 2), PAD + at(i, p * 2 + 1) / 999 * (cv.clientHeight - PAD * 2)];

  function draw() {
    plots.forEach((cv, p) => {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight, g = cv.getContext('2d');
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      for (const on of [false, true]) {
        g.fillStyle = on ? ORANGE : '#64707e';
        for (const i of every) if (picked.has(i) === on) {
          const [x, y] = pos(cv, i, p);
          g.beginPath(); g.arc(x, y, on ? 3 : 1.7, 0, 7); g.fill();
        }
      }
      if (box && box.p === p) {
        g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.setLineDash([5, 4]);
        g.strokeRect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0); g.setLineDash([]);
      }
    });
  }

  function describe() {
    const n = picked.size;
    if (!n) { status.textContent = 'Nothing selected. Drag a box over some dots.'; return; }
    const count = TOPICS.map(() => 0);
    picked.forEach(i => count[at(i, 6)]++);
    const top = count.indexOf(Math.max(...count));
    status.textContent = `${n.toLocaleString('en-US')} of ${N.toLocaleString('en-US')} tips selected. ` +
      (count[top] === n ? `All are about “${TOPICS[top]}”.` : `${Math.round(count[top] / n * 100)}% are about “${TOPICS[top]}”.`);
  }

  function pickTopic(c) {
    picked = new Set(every.filter(i => at(i, 6) === c));
    box = null;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === c));
    draw(); describe();
  }

  plots.forEach((cv, p) => {
    let dragging = false;
    const xy = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(r.width, e.clientX - r.left)), Math.max(0, Math.min(r.height, e.clientY - r.top))]; };
    cv.addEventListener('pointerdown', e => {
      const [x, y] = xy(e);
      dragging = true;
      box = { p, x0: x, y0: y, x1: x, y1: y };
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', e => {
      if (!dragging) return;
      [box.x1, box.y1] = xy(e);
      const [l, r] = [box.x0, box.x1].sort((a, b) => a - b), [t, b] = [box.y0, box.y1].sort((a, b) => a - b);
      picked = new Set(every.filter(i => { const [x, y] = pos(cv, i, p); return x >= l && x <= r && y >= t && y <= b; }));
      buttons.forEach(q => q.setAttribute('aria-pressed', false));
      draw(); describe();
    });
    const stop = () => { dragging = false; };
    cv.addEventListener('pointerup', stop);
    cv.addEventListener('pointercancel', stop);
  });

  new ResizeObserver(() => { box = null; draw(); }).observe(plots[0]);
  pickTopic(4);
})();
