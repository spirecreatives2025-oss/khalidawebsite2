// site.js — shared page behavior for all Khalida Realty pages
(function () {
  'use strict';

  // Topnav scroll shadow
  const nav = document.querySelector('.topnav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile drawer
  const toggle = document.getElementById('mobile-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const isOpen = document.body.classList.toggle('mobile-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      drawer.setAttribute('aria-hidden', String(!isOpen));
    });
    drawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        document.body.classList.remove('mobile-open');
        toggle.setAttribute('aria-expanded', 'false');
        drawer.setAttribute('aria-hidden', 'true');
      });
    });
  }

  // Scroll-triggered reveals
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('[data-animate]').forEach(el => el.classList.add('in-view'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-animate]').forEach(el => io.observe(el));

  // Stagger children
  const sio = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); sio.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });

  function wireStagger(parent) {
    Array.from(parent.children).forEach((child, i) => {
      if (!child.hasAttribute('data-animate')) {
        child.setAttribute('data-animate', 'fade-up');
        child.style.setProperty('--anim-delay', (i * 60) + 'ms');
      }
      if (!child._khrObs) { child._khrObs = true; sio.observe(child); }
    });
  }

  document.querySelectorAll('[data-stagger]').forEach(parent => {
    wireStagger(parent);
    new MutationObserver(() => wireStagger(parent)).observe(parent, { childList: true });
  });

  window._khrStaggerIO = sio;
})();
