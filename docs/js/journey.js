/* OpenHuaxia E.3: progressive enhancement; no changes to the static artwork. */
(() => {
  const main = document.querySelector('.home-main');
  const header = document.querySelector('.site-header');
  if (!main || !header) return;
  const chapters = [
    ['hero', '开篇'], ['upper', '衣礼光复'], ['ming', '大明衣冠'],
    ['lower', '衣礼沉沦'], ['extra', '衣礼长明'], ['revival', '衣礼复兴'],
    ['workshop', '数字工坊'], ['closing', '文明尾声']
  ].map(([id, label]) => ({ id, label, section: document.getElementById(id) }))
    .filter(chapter => chapter.section && main.contains(chapter.section));
  if (!chapters.length) return;
  const meter = document.createElement('div');
  meter.className = 'journey-meter';
  meter.setAttribute('role', 'progressbar');
  meter.setAttribute('aria-label', '文明长卷阅读进度');
  meter.setAttribute('aria-valuemin', '0');
  meter.setAttribute('aria-valuemax', '100');
  meter.setAttribute('aria-valuenow', '0');
  const fill = document.createElement('span');
  meter.append(fill);
  header.append(meter);
  const rail = document.createElement('nav');
  rail.className = 'journey-rail';
  rail.setAttribute('aria-label', '首页文明长卷章节');
  for (const chapter of chapters) {
    const link = document.createElement('a');
    link.href = '#' + chapter.id;
    link.title = chapter.label;
    link.setAttribute('aria-label', chapter.label);
    rail.append(link);
    chapter.link = link;
  }
  document.body.append(rail);
  let pending = false, active = null, previous = -1;
  function update() {
    pending = false;
    const root = document.documentElement;
    const max = Math.max(0, root.scrollHeight - window.innerHeight);
    const value = max ? Math.round(Math.max(0, Math.min(1, window.scrollY / max)) * 100) : 0;
    if (value !== previous) {
      fill.style.transform = 'scaleX(' + value / 100 + ')';
      meter.setAttribute('aria-valuenow', String(value));
      previous = value;
    }
    const line = Math.min(window.innerHeight - 1, Math.max(header.getBoundingClientRect().bottom + 24, window.innerHeight * .38));
    let current = chapters[0];
    for (const chapter of chapters) {
      if (chapter.section.getBoundingClientRect().top <= line) current = chapter;
    }
    if (max && value === 100) current = chapters[chapters.length - 1];
    if (active !== current) {
      if (active) active.link.removeAttribute('aria-current');
      current.link.setAttribute('aria-current', 'location');
      active = current;
    }
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('load', schedule, { once: true });
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(main);
  update();
  // One gentle entrance per section. Never animate the hero, text or interactive exhibits.
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!reduced.matches) entry.target.classList.add('journey-entered');
        observer.unobserve(entry.target);
      }
    }, { threshold: .15 });
    main.querySelectorAll('.chapter-panel, .closing-panel').forEach(section => observer.observe(section));
  }
})();
