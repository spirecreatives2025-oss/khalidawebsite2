// Shared rendering helpers used across the Khalida site.
(function() {
  'use strict';

  const ICONS = {
    pin: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    bed: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9V6a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v3"/><path d="M2 9v10"/><path d="M22 9v10"/><path d="M2 14h20"/><path d="M2 19h20"/><path d="M7 9V7"/></svg>',
    bath: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12V5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2"/><path d="M2 12h20"/><path d="M5 17l-1 3"/><path d="M19 17l1 3"/><path d="M3 12v3a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-3"/><circle cx="7" cy="6" r="1"/></svg>',
    sqft: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 3v18"/></svg>',
    arrow: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    heart: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  };
  window.KHR_ICONS = ICONS;

  function savedSet() {
    try {
      return new Set(JSON.parse(localStorage.getItem('khr_saved') || '[]'));
    } catch (e) { return new Set(); }
  }
  function saveSaved(set) {
    localStorage.setItem('khr_saved', JSON.stringify([...set]));
  }
  window.KHR_SAVED = savedSet;
  window.KHR_TOGGLE_SAVED = function(id) {
    const s = savedSet();
    if (s.has(id)) s.delete(id); else s.add(id);
    saveSaved(s);
    return s.has(id);
  };

  window.KHR_PROPERTY_CARD = function(p, opts = {}) {
    const saved = savedSet().has(p.id);
    const badgeClass = p.featured ? 'pcard-badge featured' : 'pcard-badge';
    const badgeText = p.featured ? 'Featured' : 'For Sale';
    return `
      <a class="pcard" href="property.html?id=${p.id}" data-id="${p.id}">
        <div class="pcard-photo" style="background-image: url('${p.photo}');">
          <span class="${badgeClass}">${badgeText}</span>
          <button class="pcard-heart ${saved ? 'saved' : ''}" data-heart="${p.id}" aria-label="Save listing" onclick="event.preventDefault(); event.stopPropagation(); KHR_handleHeart(this);">
            ${ICONS.heart}
          </button>
        </div>
        <div class="pcard-meta">
          <span class="pcard-loc">${ICONS.pin} ${p.location}</span>
          <div class="pcard-title">${p.title}</div>
          <div class="pcard-specs">
            <span class="pcard-spec">${ICONS.bed} ${p.beds} Bed${p.beds>1?'s':''}</span>
            <span class="pcard-spec">${ICONS.bath} ${p.baths} Bath${p.baths>1?'s':''}</span>
            <span class="pcard-spec">${ICONS.sqft} ${p.sqft.toLocaleString()} SQ FT</span>
          </div>
          <div class="pcard-foot">
            <div class="pcard-price">${KHR_FMT_PRICE(p.price)}</div>
            <span class="pcard-cta">View details ${ICONS.arrow}</span>
          </div>
        </div>
      </a>
    `;
  };

  window.KHR_handleHeart = function(btn) {
    const id = btn.getAttribute('data-heart');
    const isSaved = window.KHR_TOGGLE_SAVED(id);
    document.querySelectorAll(`[data-heart="${id}"]`).forEach(b => {
      b.classList.toggle('saved', isSaved);
    });
  };

  window.KHR_RENDER_GRID = function(targetSelector, items, opts = {}) {
    const el = document.querySelector(targetSelector);
    if (!el) return;
    if (!items.length) {
      el.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>No properties match your filters.</h3>
          <p>Try widening the price range or clearing one of the filters.</p>
        </div>`;
      return;
    }
    el.innerHTML = items.map(p => window.KHR_PROPERTY_CARD(p, opts)).join('');
  };

  // Home page: render featured + recent grids if those elements exist
  document.addEventListener('DOMContentLoaded', () => {
    if (!window.KHR_PROPERTIES) return;
    const featured = window.KHR_PROPERTIES.filter(p => p.featured).slice(0, 6);
    const recent = window.KHR_PROPERTIES.filter(p => !p.featured).slice(0, 6);
    window.KHR_RENDER_GRID('#featured-grid', featured);
    window.KHR_RENDER_GRID('#recent-grid', recent);

    // Hero search submits → properties page with filters
    const heroForm = document.getElementById('hero-search');
    if (heroForm) {
      heroForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        const t = document.getElementById('hs-type').value;
        const p = document.getElementById('hs-price').value;
        const a = document.getElementById('hs-area').value;
        if (t && t !== 'Any type') params.set('type', t);
        if (p && p !== 'any') params.set('price', p);
        if (a && a !== 'All areas') params.set('area', a);
        window.location.href = 'properties.html' + (params.toString() ? '?' + params.toString() : '');
      });
    }
  });
})();
