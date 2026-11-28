(() => {
  const bar = document.querySelector('.okuma-ilerlemesi');
  const page = document.scrollingElement || document.documentElement;
  function update() {
    const distance = page.scrollHeight - page.clientHeight;
    const fraction = distance > 0 ? page.scrollTop / distance : 1;
    bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, fraction)) + ')';
  }
  document.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(document.body);
  update();
})();
