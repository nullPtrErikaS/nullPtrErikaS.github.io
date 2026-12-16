// Everything on one calendar. Months count from May 2023 (0) to December 2026 (43).
(() => {
  const M = 44, NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // Each item: [name, first month, last month, row within its lane]
  const LANES = [
    ['Classes', 'classes', [['UIC', 0, 12, 0], ['UW–Madison', 16, 43, 0]]],
    ['Work and programs', 'work', [
      ['KPMG', 0, 0, 0], ['Tech in Residence', 8, 12, 0], ['Headstarter', 14, 16, 0], ["L'SPACE software lead", 20, 24, 0], ["L'SPACE chief scientist", 28, 31, 0], ['NASA Headquarters', 37, 39, 0],
      ['AbbVie', 12, 15, 1], ['Snap', 16, 18, 1], ['AbbVie', 24, 27, 1]]],
    ['Research', 'research', [
      ['Early Research Scholars', 3, 12, 0], ['Hanna: robot learning', 16, 43, 0],
      ['Digital twin', 9, 12, 1], ['Gleicher: text exploration', 28, 36, 1], ['Paulun Lab', 40, 43, 1]]],
    ['Community', 'clubs', [
      ['Women in CS', 0, 12, 0], ['MadHacks organizer', 23, 30, 0], ['LOGICA', 2, 12, 1], ['Flourish', 0, 4, 2], ['SparkHacks organizer', 4, 9, 2]]],
  ];
  const chart = document.getElementById('chart');
  const pct = m => `${m / M * 100}%`;
  const make = (tag, cls, parent, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; parent.append(e); return e; };
  const date = m => `${NAMES[(m + 4) % 12]} ${2023 + Math.floor((m + 4) / 12)}`;

  const years = make('div', 'years', chart);
  [[0, '2023'], [8, '2024'], [20, '2025'], [32, '2026']].forEach(([m, y]) => { make('span', '', years, y).style.left = pct(m); });

  const bars = [];
  for (const [title, cls, items] of LANES) {
    const lane = make('div', `lane ${cls}`, chart);
    make('p', 'lane-name', lane, title);
    const track = make('div', 'track', lane);
    track.style.height = `${(Math.max(...items.map(i => i[3])) + 1) * 2.5}rem`;
    for (const [name, a, b, row] of items) {
      const bar = make('div', 'bar', track);
      bar.style.cssText = `left:${pct(a)};width:${pct(b - a + 1)};top:${row * 2.5}rem;--i:${a}`;
      make('span', '', bar, name);
      make('span', 'sr', bar, a === b ? date(a) : `${date(a)} to ${date(b)}`);
      bars.push({ bar, name, a, b });
    }
  }
  const head = make('div', 'playhead', chart), label = make('span', '', head);
  head.setAttribute('aria-hidden', 'true');

  // Hover (or tap) a month to see what was going on in it.
  function show(e) {
    const r = chart.getBoundingClientRect(), m = Math.max(0, Math.min(M - 1, Math.floor((e.clientX - r.left) / r.width * M)));
    chart.classList.add('scrub');
    bars.forEach(x => x.bar.classList.toggle('on', x.a <= m && m <= x.b));
    head.style.left = pct(m + 0.5);
    label.textContent = date(m);
    label.style.marginLeft = m < 2 ? '2.5rem' : m > M - 3 ? '-2.5rem' : '';
  }
  chart.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') show(e); });
  chart.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') chart.classList.remove('scrub'); });
  chart.addEventListener('click', show);

  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { chart.classList.add('draw'); o.disconnect(); } }, { threshold: 0.25 }).observe(chart);
})();
