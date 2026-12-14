{
  const header = document.querySelector('header');
  const btn = document.querySelector('.menu-btn');
  btn.addEventListener('click', () => {
    const open = header.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });

  const fab = document.querySelector('.fab');
  const onScroll = () => fab.classList.toggle('show', scrollY > innerHeight * 0.8);
  addEventListener('scroll', onScroll, {passive: true});
  onScroll();

  // Back to top: scroll the window itself (an anchor jump to the sticky header does nothing)
  document.querySelectorAll('a[href="#top"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    history.replaceState(null, '', location.pathname + location.search);
  }));

  // Animated previews load and play only while on screen; never with reduced motion
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vids = document.querySelectorAll('video[data-src]');
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
        else v.pause();
      }
    }, {rootMargin: '200px 0px'});
    vids.forEach(v => io.observe(v));
  }

  // Lightbox for images on project pages
  const lb = document.querySelector('.lightbox');
  const imgs = [...document.querySelectorAll('img[data-zoom]')];
  if (lb && imgs.length) {
    const big = lb.querySelector('img'), cap = lb.querySelector('.lb-cap');
    let i = 0, last = null;
    const show = n => {
      i = (n + imgs.length) % imgs.length;
      const el = imgs[i];
      big.src = el.currentSrc && !el.currentSrc.includes('-960.') ? el.currentSrc : el.getAttribute('src');
      big.alt = el.alt;
      const fc = el.closest('figure')?.querySelector('figcaption');
      cap.textContent = fc ? fc.textContent : el.alt;
    };
    const open = n => { last = document.activeElement; show(n); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; big.removeAttribute('src'); last?.focus(); };
    const multi = imgs.length > 1;
    lb.querySelector('.lb-prev').hidden = !multi;
    lb.querySelector('.lb-next').hidden = !multi;
    imgs.forEach((el, n) => {
      el.tabIndex = 0;
      el.addEventListener('click', () => open(n));
      el.addEventListener('keydown', e => { if (e.key === 'Enter') open(n); });
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(i - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(i + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft' && multi) show(i - 1);
      else if (e.key === 'ArrowRight' && multi) show(i + 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive: true});
    lb.addEventListener('touchend', e => {
      if (x0 === null || !multi) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
    });
  }
}
