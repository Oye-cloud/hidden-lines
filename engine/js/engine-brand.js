/* The way back to Hidden Lines from the interactive engine (left out when the page is embedded).
   Desktop: a tab fixed at the top of the sheet. Phone: a row right under the sheet's own header. */
if (window.self === window.top) {
  const bar = document.createElement('nav');
  bar.className = 'hl-bar';
  bar.innerHTML = '<a href="../">← <b>HIDDEN LINES</b></a><a data-yt="ep01" hidden>Watch Episode 1 ↗</a>';
  const place = () => {
    const top = document.querySelector('.topbar');
    if (!top) return setTimeout(place, 50);
    top.after(bar);
    const s = document.createElement('script'); s.src = '../links.js'; document.body.appendChild(s);
  };
  place();
}
