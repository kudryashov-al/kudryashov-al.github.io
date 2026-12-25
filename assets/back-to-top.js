(() => {
  'use strict';
  if (document.querySelector('[data-site-back-to-top]')) return;
  const main = document.querySelector('main');
  if (!main) return;
  const labels = {ru:'Наверх', en:'Back to top', zh:'返回顶部'};
  const label = labels[document.documentElement.lang.split('-')[0]] || labels.ru;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'site-back-to-top';
  b.dataset.siteBackToTop = '';
  b.setAttribute('aria-label', label); b.title = label;
  b.textContent = '↑'; b.hidden = true;
  document.body.append(b);
  const update = () => { b.hidden = window.scrollY <= 1 || Boolean(document.fullscreenElement); };
  b.addEventListener('click', () => {
    const target = document.querySelector('header.site-head') || main;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex','-1');
    target.focus({preventScroll:true});
    window.scrollTo({top:0,left:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('pageshow', update);
  document.addEventListener('fullscreenchange', update);
  update();
})();
