(() => {
  const scenes = [...document.querySelectorAll('[data-scene]')];
  if (!scenes.length) return;
  const bar = document.querySelector('[data-demo-progress]');
  const label = document.querySelector('[data-demo-label]');
  let index = 0, timer = null;
  const show = (next) => {
    index = (next + scenes.length) % scenes.length;
    scenes.forEach((scene, i) => scene.classList.toggle('active', i === index));
    if (bar) bar.style.width = `${((index + 1) / scenes.length) * 100}%`;
    if (label) label.textContent = `Passo ${index + 1} di ${scenes.length}`;
  };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  const play = () => { stop(); timer = setInterval(() => show(index + 1), 6000); };
  document.querySelector('[data-demo-play]')?.addEventListener('click', play);
  document.querySelector('[data-demo-pause]')?.addEventListener('click', stop);
  document.querySelector('[data-demo-next]')?.addEventListener('click', () => { stop(); show(index + 1); });
  document.querySelector('[data-demo-prev]')?.addEventListener('click', () => { stop(); show(index - 1); });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play();
  show(0);
})();
