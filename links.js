/* Fill these in once the videos are live; empty links stay hidden. */
const HL_LINKS = {
  channel: '',   // e.g. https://www.youtube.com/@hiddenlines
  ep01: '',      // e.g. https://youtu.be/XXXXXXXXXXX
};
document.querySelectorAll('[data-yt]').forEach((a) => {
  const url = HL_LINKS[a.dataset.yt];
  if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.hidden = false; }
});
