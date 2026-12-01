/* Site extras for the interactive engine: the "Try this" challenges (each one sets the machine up for you)
   and the episode link in the header. */
(function wait() {
  const S = window.__sheet, rail = document.querySelector('.hl-rail');
  if (!S || !rail) return setTimeout(wait, 60);
  const click = (sel) => document.querySelector(sel)?.click();
  const speed = (s) => click(`#slowSeg button[data-s="${s}"]`);
  const drive = (v) => { const d = document.getElementById('drive'); d.value = v; d.dispatchEvent(new Event('input')); };
  const layer = (key, on) => { const b = document.querySelector(`.tog[data-layer="${key}"]`); if (b && b.classList.contains('on') !== on) b.click(); };
  const TASKS = [
    ['Watch one cylinder breathe', 'Cylinder 1 at 1/200 speed', () => { S.setFocus(0); drive(15); speed(200); S.setPlaying(true); }],
    ['Freeze the bang', 'Then read the cylinder pressure', () => { S.setFocus(0); S.jumpTo(395); }],
    ['Floor it', '6,000 rpm, shown at 1/12 speed', () => { drive(94); speed(12); S.setPlaying(true); }],
    ['Take the casing off', 'Just the moving parts', () => { layer('casing', false); layer('callouts', true); }],
  ];
  const card = document.createElement('section');
  card.className = 'hl-card hl-try';
  card.innerHTML = '<span class="hl-k">Try this</span><ol></ol>';
  TASKS.forEach(([t, sub, run], i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button"><b>${i + 1}</b><span>${t}<em>${sub}</em></span></button>`;
    li.firstChild.addEventListener('click', run);
    card.querySelector('ol').appendChild(li);
  });
  rail.appendChild(card);
  const s = document.createElement('script'); s.src = '../links.js'; document.body.appendChild(s);
})();
