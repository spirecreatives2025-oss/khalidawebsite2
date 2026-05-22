// Properties list page — filter, sort, paginate
(function() {
  'use strict';

  const PER_PAGE = 6;

  const state = {
    q: '',
    type: 'All types',
    price: 'any',
    area: 'All areas',
    beds: 0,
    sort: 'featured',
    view: 'grid',
    page: 1,
  };

  // ---- Read initial state from URL ----
  function readUrlParams() {
    const p = new URLSearchParams(window.location.search);
    if (p.has('q')) state.q = p.get('q');
    if (p.has('type')) state.type = p.get('type');
    if (p.has('price')) state.price = p.get('price');
    if (p.has('area')) state.area = p.get('area');
    if (p.has('beds')) state.beds = parseInt(p.get('beds'), 10) || 0;
    if (p.has('sort')) state.sort = p.get('sort');
    if (p.has('page')) state.page = parseInt(p.get('page'), 10) || 1;
  }

  function syncForm() {
    const q = document.getElementById('fb-q');
    const t = document.getElementById('fb-type');
    const pr = document.getElementById('fb-price');
    const a = document.getElementById('fb-area');
    const b = document.getElementById('fb-beds');
    const s = document.getElementById('sort');
    if (q) q.value = state.q;
    if (t) t.value = state.type;
    if (pr) pr.value = state.price;
    if (a) a.value = state.area;
    if (b) b.value = String(state.beds);
    if (s) s.value = state.sort;
  }

  function writeUrlParams(replace = true) {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.type && state.type !== 'All types') p.set('type', state.type);
    if (state.price && state.price !== 'any') p.set('price', state.price);
    if (state.area && state.area !== 'All areas') p.set('area', state.area);
    if (state.beds) p.set('beds', state.beds);
    if (state.sort && state.sort !== 'featured') p.set('sort', state.sort);
    if (state.page > 1) p.set('page', state.page);
    const next = window.location.pathname + (p.toString() ? '?' + p.toString() : '');
    if (replace) window.history.replaceState(null, '', next);
    else window.history.pushState(null, '', next);
  }

  function filterSort() {
    let items = window.KHR_PROPERTIES.slice();

    // Search
    if (state.q.trim()) {
      const q = state.q.trim().toLowerCase();
      items = items.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q)
      );
    }
    if (state.type && state.type !== 'All types') {
      items = items.filter(p => p.type === state.type);
    }
    if (state.area && state.area !== 'All areas') {
      items = items.filter(p => p.area === state.area);
    }
    if (state.beds) {
      items = items.filter(p => p.beds >= state.beds);
    }
    if (state.price && state.price !== 'any') {
      const [minS, maxS] = state.price.split('-');
      const min = parseFloat(minS) || 0;
      const max = maxS === 'Infinity' ? Infinity : (parseFloat(maxS) || Infinity);
      items = items.filter(p => p.price >= min && p.price <= max);
    }

    // Sort
    switch (state.sort) {
      case 'price-asc':  items.sort((a,b) => a.price - b.price); break;
      case 'price-desc': items.sort((a,b) => b.price - a.price); break;
      case 'size-desc':  items.sort((a,b) => b.sqft - a.sqft); break;
      case 'newest':     items.sort((a,b) => b.year - a.year); break;
      case 'featured':
      default:           items.sort((a,b) => (b.featured?1:0) - (a.featured?1:0));
    }
    return items;
  }

  function renderChips() {
    const host = document.getElementById('active-chips');
    if (!host) return;
    const chips = [];
    if (state.q) chips.push({ k: 'q', label: `“${state.q}”`, clear: () => state.q = '' });
    if (state.type !== 'All types') chips.push({ k: 'type', label: state.type, clear: () => state.type = 'All types' });
    if (state.area !== 'All areas') chips.push({ k: 'area', label: state.area, clear: () => state.area = 'All areas' });
    if (state.beds) chips.push({ k: 'beds', label: state.beds + '+ beds', clear: () => state.beds = 0 });
    if (state.price !== 'any') {
      const bucket = window.KHR_PRICE_BUCKETS.find(b => `${b.min}-${b.max === Infinity ? 'Infinity' : b.max}` === state.price);
      chips.push({ k: 'price', label: bucket ? bucket.label : 'Price', clear: () => state.price = 'any' });
    }
    if (!chips.length) {
      host.innerHTML = '';
      return;
    }
    host.innerHTML = chips.map((c, i) =>
      `<button type="button" class="chip" data-chip-idx="${i}">${c.label} <span class="x">×</span></button>`
    ).join('') + `<button type="button" class="chip clear-all">Clear all</button>`;

    host.querySelectorAll('[data-chip-idx]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.getAttribute('data-chip-idx'), 10);
        chips[idx].clear();
        state.page = 1;
        syncForm();
        rerender();
      });
    });
    host.querySelector('.clear-all').addEventListener('click', () => {
      state.q = ''; state.type = 'All types'; state.area = 'All areas';
      state.price = 'any'; state.beds = 0; state.page = 1;
      syncForm();
      rerender();
    });
  }

  function renderPagination(total) {
    const host = document.getElementById('pagination');
    if (!host) return;
    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
    if (totalPages <= 1) { host.innerHTML = ''; return; }
    const pages = [];
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    host.innerHTML = `
      <button class="page-btn" data-page="prev" ${state.page === 1 ? 'disabled' : ''}>← Prev</button>
      ${pages.map(i => `<button class="page-btn ${i === state.page ? 'active' : ''}" data-page="${i}">${i}</button>`).join('')}
      <button class="page-btn" data-page="next" ${state.page === totalPages ? 'disabled' : ''}>Next →</button>
    `;
    host.querySelectorAll('[data-page]').forEach(el => {
      el.addEventListener('click', () => {
        const v = el.getAttribute('data-page');
        if (v === 'prev') state.page = Math.max(1, state.page - 1);
        else if (v === 'next') state.page = Math.min(totalPages, state.page + 1);
        else state.page = parseInt(v, 10);
        rerender();
        window.scrollTo({ top: document.querySelector('.toolbar').offsetTop - 100, behavior: 'smooth' });
      });
    });
  }

  function rerender() {
    const all = filterSort();
    const total = all.length;
    const start = (state.page - 1) * PER_PAGE;
    const items = all.slice(start, start + PER_PAGE);

    document.getElementById('result-count').textContent = total;
    const sub = document.getElementById('result-sub');
    if (total === 0) sub.textContent = 'No matches — try clearing a filter.';
    else if (total === 1) sub.textContent = 'property matching your filters';
    else sub.textContent = `· showing ${start + 1}–${Math.min(start + items.length, total)}`;

    const grid = document.getElementById('list-grid');
    grid.className = 'property-grid' + (state.view === 'list' ? ' list-view' : '');
    window.KHR_RENDER_GRID('#list-grid', items);

    renderChips();
    renderPagination(total);
    writeUrlParams(true);
  }

  function wireForm() {
    const form = document.getElementById('filterbar');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        state.q = document.getElementById('fb-q').value;
        state.type = document.getElementById('fb-type').value;
        state.price = document.getElementById('fb-price').value;
        state.area = document.getElementById('fb-area').value;
        state.beds = parseInt(document.getElementById('fb-beds').value, 10) || 0;
        state.page = 1;
        rerender();
      });
      // Live update on dropdown change
      ['fb-type','fb-price','fb-area','fb-beds'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', () => {
          state[id.replace('fb-','').replace('beds','beds')] = id === 'fb-beds' ? (parseInt(el.value,10) || 0) : el.value;
          state.page = 1;
          rerender();
        });
      });
      const q = document.getElementById('fb-q');
      if (q) q.addEventListener('input', () => {
        state.q = q.value;
        state.page = 1;
        rerender();
      });
    }
    document.getElementById('sort').addEventListener('change', (e) => {
      state.sort = e.target.value;
      state.page = 1;
      rerender();
    });
    document.querySelectorAll('.view-toggle button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.view-toggle button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.view = btn.getAttribute('data-view');
        rerender();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    readUrlParams();
    syncForm();
    wireForm();
    rerender();
  });
})();
