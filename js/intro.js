// Types the name, pauses, deletes it and types it again.
// The name is already in the HTML, so it reads fine without this.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = document.getElementById('typed-name'), full = el.textContent;
  const TYPE = 200, DELETE = 100, PAUSE = 3000;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // A zero-width space keeps the line from collapsing while it's empty.
  const set = n => { el.textContent = full.slice(0, n) || '\u200b'; };
  (async () => {
    el.classList.add('caret');
    for (;;) {
      await wait(PAUSE);
      for (let n = full.length - 1; n >= 0; n--) { set(n); await wait(DELETE); }
      await wait(400);
      for (let n = 1; n <= full.length; n++) { set(n); await wait(TYPE); }
    }
  })();
})();
