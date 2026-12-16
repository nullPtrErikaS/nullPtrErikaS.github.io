// Path-Mind in the browser: the same tabular Q-learning as
// github.com/nullPtrErikaS/Path-Mind (maze_solver/q_learning.py), same maze.txt.
(() => {
  const MAZE = ['S#...', '.#.#.', '...#.', '##.#.', '....G'];
  const N = 5, START = 0, GOAL = N * N - 1;
  const MOVES = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // up, down, left, right
  const NAMES = ['up', 'down', 'left', 'right'];
  const EPISODES = 1000, ALPHA = 0.1, GAMMA = 0.9, EPS_MIN = 0.05, EPS_DECAY = 0.995, MAX_STEPS = N * N * 4;

  const board = document.getElementById('maze');
  const status = document.getElementById('status');
  const trainBtn = document.getElementById('train');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let walls, agent, frame = 0, timer = 0;

  const cells = Array.from({ length: N * N }, (_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cell';
    if (i === START || i === GOAL) b.setAttribute('aria-disabled', 'true');
    else b.addEventListener('click', () => { walls[i] = !walls[i]; solve(); });
    board.append(b);
    return b;
  });
  const dot = document.createElement('div');
  dot.className = 'agent';
  board.append(dot);

  const original = () => [...MAZE.join('')].map(c => c === '#');

  function step(s, a) {
    const r = Math.floor(s / N) + MOVES[a][0], c = s % N + MOVES[a][1], t = r * N + c;
    if (r < 0 || r >= N || c < 0 || c >= N || walls[t]) return [s, -5, false];
    return t === GOAL ? [t, 100, true] : [t, -1, false];
  }

  function reachable() {
    const seen = new Set([START]), queue = [START];
    for (const s of queue) for (let a = 0; a < 4; a++) {
      const t = step(s, a)[0];
      if (!seen.has(t)) { seen.add(t); queue.push(t); }
    }
    return seen.has(GOAL);
  }

  function best(q) {
    const m = Math.max(...q), ties = [0, 1, 2, 3].filter(a => q[a] === m);
    return ties[Math.floor(Math.random() * ties.length)];
  }

  const newAgent = () => ({ q: cells.map(() => [0, 0, 0, 0]), s: START, steps: 0, episode: 0, eps: 1 });

  function tick(g) {
    const a = Math.random() < g.eps ? Math.floor(Math.random() * 4) : best(g.q[g.s]);
    const [t, reward, done] = step(g.s, a);
    const next = done ? 0 : Math.max(...g.q[t]);
    g.q[g.s][a] += ALPHA * (reward + GAMMA * next - g.q[g.s][a]);
    g.s = t;
    if (done || ++g.steps >= MAX_STEPS) {
      g.s = START; g.steps = 0; g.episode++;
      g.eps = Math.max(EPS_MIN, g.eps * EPS_DECAY);
    }
  }

  function greedyPath(g) {
    const path = [START];
    while (path.at(-1) !== GOAL) {
      const s = path.at(-1), t = step(s, best(g.q[s]))[0];
      if (path.includes(t)) return null;
      path.push(t);
    }
    return path;
  }

  function draw(g, path) {
    cells.forEach((b, i) => {
      const end = i === START || i === GOAL;
      const value = Math.max(...g.q[i]), known = value > 0;
      b.classList.toggle('wall', walls[i]);
      b.classList.toggle('path', !!path && path.includes(i));
      // Warmer squares are the ones the agent expects more reward from.
      b.style.backgroundColor = walls[i] ? '' : i === GOAL ? 'var(--orange)' : known
        ? `color-mix(in srgb, var(--orange) ${Math.round(Math.min(value, 100) * 0.75)}%, white)` : '';
      const dir = known ? g.q[i].indexOf(value) : -1;
      b.innerHTML = end ? (i === START ? 'S' : 'G') : walls[i] || !known ? '' :
        `<svg viewBox="0 0 20 20" aria-hidden="true" style="transform:rotate(${[0, 180, 270, 90][dir]}deg)"><path d="M10 17V4M4 10l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>`;
      const what = i === START ? 'start' : i === GOAL ? 'goal' : walls[i] ? 'wall' : known ? `open, best move ${NAMES[dir]}` : 'open';
      b.setAttribute('aria-label', `Row ${Math.floor(i / N) + 1}, column ${i % N + 1}: ${what}`);
    });
  }

  function place(s) {
    dot.style.left = `${cells[s].offsetLeft + cells[s].offsetWidth / 2}px`;
    dot.style.top = `${cells[s].offsetTop + cells[s].offsetHeight / 2}px`;
  }

  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    trainBtn.textContent = 'Watch it learn';
    dot.hidden = true;
  }

  function blocked() {
    if (reachable()) return false;
    agent = newAgent();
    draw(agent);
    status.textContent = "There's no way through from S to G. Open up a wall.";
    return true;
  }

  function finish(replay) {
    let path;
    while (!(path = greedyPath(agent))) tick(agent);
    draw(agent, path);
    status.textContent = `Solved. After ${EPISODES.toLocaleString('en-US')} practice runs it gets there in ${path.length - 1} moves.`;
    if (!replay) return;
    dot.hidden = false;
    let i = 0;
    (function walk() {
      place(path[i]);
      if (++i < path.length) timer = setTimeout(walk, 130);
      else timer = setTimeout(() => { dot.hidden = true; }, 600);
    })();
  }

  // Train instantly and show the answer.
  function solve() {
    stop();
    if (blocked()) return;
    agent = newAgent();
    while (agent.episode < EPISODES) tick(agent);
    finish(false);
  }

  // Train on screen: slow enough to follow at first, then speeding up.
  function watch() {
    stop();
    if (blocked()) return;
    if (reduced.matches) return solve();
    agent = newAgent();
    trainBtn.textContent = 'Skip to the end';
    dot.hidden = false;
    const t0 = performance.now();
    let last = t0, owed = 0;
    (function loop(now) {
      owed += Math.min(now - last, 50) / 1000 * 12 * Math.exp((now - t0) / 1100);
      last = now;
      for (; owed >= 1 && agent.episode < EPISODES; owed--) tick(agent);
      if (agent.episode >= EPISODES) { stop(); return finish(true); }
      draw(agent);
      place(agent.s);
      status.textContent = `Practice run ${agent.episode + 1} of ${EPISODES.toLocaleString('en-US')}. ${Math.round(agent.eps * 100)}% of its moves are random guesses.`;
      frame = requestAnimationFrame(loop);
    })(t0);
  }

  trainBtn.addEventListener('click', () => trainBtn.textContent === 'Watch it learn' ? watch() : solve());
  document.getElementById('reset').addEventListener('click', () => { walls = original(); solve(); });

  walls = original();
  solve();
})();
