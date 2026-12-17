'use strict';

const categories = [
  ['todos', 'Todos'], ['tapas', 'Tapas de empanadas'], ['prepizzas', 'Prepizzas'],
  ['aceitunas', 'Aceitunas'], ['quesos', 'Quesos'], ['fiambres', 'Fiambres'], ['almacen', 'Almacén y otros']
];

const products = [
  { id: 1, name: 'Tapas criollas', category: 'tapas', brand: 'Marca surtida', presentation: 'Pack gastronómico', image: 'producto-tapas-criollas.webp' },
  { id: 2, name: 'Tapas de hojaldre', category: 'tapas', brand: 'Marca surtida', presentation: 'Pack gastronómico', image: 'producto-tapas-hojaldradas.webp' },
  { id: 3, name: 'Prepizza clásica', category: 'prepizzas', brand: 'Marca surtida', presentation: 'Pack por unidades', image: 'producto-prepizza-clasica.webp' },
  { id: 4, name: 'Prepizza individual', category: 'prepizzas', brand: 'Marca surtida', presentation: 'Pack por unidades', image: 'producto-prepizza-individual.webp' },
  { id: 5, name: 'Aceitunas verdes', category: 'aceitunas', brand: 'Marca surtida', presentation: 'Presentación gastronómica', image: 'producto-aceitunas-verdes.webp' },
  { id: 6, name: 'Aceitunas negras', category: 'aceitunas', brand: 'Marca surtida', presentation: 'Presentación gastronómica', image: 'producto-aceitunas-negras.webp' },
  { id: 7, name: 'Muzzarella en barra', category: 'quesos', brand: 'Marca surtida', presentation: 'Barra / horma', image: 'producto-muzzarella-barra.webp' },
  { id: 8, name: 'Queso cremoso', category: 'quesos', brand: 'Marca surtida', presentation: 'Horma', image: 'producto-queso-cremoso.webp' },
  { id: 9, name: 'Jamón cocido', category: 'fiambres', brand: 'Marca surtida', presentation: 'Pieza', image: 'producto-jamon-cocido.webp' },
  { id: 10, name: 'Salame', category: 'fiambres', brand: 'Marca surtida', presentation: 'Pieza', image: 'producto-salame.webp' }
];

const $ = selector => document.querySelector(selector);
const productsById = new Map(products.map(p => [p.id, p]));
const categoryNames = new Map(categories);
const grid = $('#product-grid');
const filters = $('#categorias');
const search = $('#product-search');
const dialog = $('#order-drawer');
const rows = $('#order-items');
const count = $('#order-count');
const head = $('#masthead');
const menu = $('.menu-button');
const storageKey = 'gentilezzaOrder';
let filter = 'todos';

function getStored(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function store(key, value) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}

const colors = { clasica: '#731f1b', alternativa: '#143e31', moderna: '#212c40' };
function setTheme(theme) {
  const active = Object.hasOwn(colors, theme) ? theme : 'clasica';
  document.body.dataset.theme = active;
  $('#theme-select').value = active;
  $('meta[name="theme-color"]').content = colors[active];
}
setTheme(getStored('gentilezzaTheme'));
$('#theme-select').addEventListener('change', event => {
  setTheme(event.target.value);
  store('gentilezzaTheme', event.target.value);
});
$('#year').textContent = new Date().getFullYear();

function readOrder() {
  const valid = {};
  try {
    const raw = JSON.parse(getStored(storageKey));
    if (!raw || Array.isArray(raw) || typeof raw !== 'object') return valid;
    products.forEach(({id}) => {
      const n = Number(raw[id]);
      if (Number.isSafeInteger(n) && n > 0) valid[id] = n;
    });
  } catch { return valid; }
  return valid;
}
let order = readOrder();

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/mozzarella|muzarela|muzzarela|muzarella/g, 'muzzarella');
}

function renderCatalog() {
  const words = normalize(search.value).trim().split(/\s+/);
  const list = products.filter(p => {
    if (filter !== 'todos' && p.category !== filter) return false;
    const haystack = normalize([p.name, p.presentation, p.brand, categoryNames.get(p.category)].join(' '));
    return words.every(word => haystack.includes(word));
  });
  filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(filter === b.dataset.filter)));
  grid.innerHTML = list.map(p => `
    <article class="product">
      <div class="thumb">
        <img src="assets/images/${p.image}" alt="" loading="lazy" width="1254" height="1254" decoding="async">
      </div>
      <div class="copy"><h3>${p.name}</h3><p>${p.presentation}</p></div>
      <div class="select-item" data-item="${p.id}">${controls(p)}</div>
    </article>`).join('');
  $('#matches').textContent = list.length === 1 ? '1 producto' : list.length + ' productos';
  $('#empty-state').hidden = list.length > 0;
  if (!list.length) $('#empty-state p').textContent = 'No encontramos productos con esa búsqueda.';
}
filters.innerHTML = categories.filter(([key]) => key === 'todos' || products.some(p => p.category === key))
  .map(([key, label]) => `<button type="button" data-filter="${key}">${label}</button>`).join('');
filters.addEventListener('click', e => {
  const button = e.target.closest('button[data-filter]');
  if (!button) return;
  filter = button.dataset.filter;
  renderCatalog();
});
search.addEventListener('input', renderCatalog);
$('#show-all').addEventListener('click', () => {
  search.value = '';
  filter = 'todos';
  renderCatalog();
  search.focus();
});

function controls(p) {
  const qty = order[p.id] || 0;
  if (!qty) return `<button type="button" data-delta="1" class="add" aria-label="Agregar ${p.name}">Agregar <span aria-hidden="true">+</span></button>`;
  return `<div class="stepper">
    <button type="button" data-delta="-1" aria-label="${qty === 1 ? 'Quitar' : 'Restar una unidad de'} ${p.name}">−</button>
    <output aria-label="Cantidad de ${p.name}">${qty}</output>
    <button type="button" data-delta="1" aria-label="Sumar una unidad de ${p.name}" ${qty >= Number.MAX_SAFE_INTEGER ? 'disabled' : ''}>+</button>
  </div>`;
}
function selected() {
  return products.filter(p => order[p.id] > 0);
}
function refreshCount() {
  const total = selected().reduce((sum, p) => sum + order[p.id], 0);
  count.textContent = total;
  $('.basket').classList.toggle('filled', total > 0);
}
function resetCopy() {
  $('#copy-status').textContent = '';
  $('#copy-fallback').hidden = true;
  $('#plain-order').value = '';
  $('#confirm-clear').hidden = true;
}
function renderOrder() {
  const list = selected();
  const empty = !list.length;
  rows.innerHTML = empty ? '<p class="empty-order">Todavía no agregaste productos.</p>' : list.map(p => `
    <div class="order-item" data-item="${p.id}">
      <div><h3>${p.name}</h3><p>${p.presentation}</p></div>
      ${controls(p)}
    </div>`).join('');
  $('#copy-order').hidden = empty;
  $('#clear-order').hidden = empty;
  $('#resume').textContent = empty ? 'Ir al catálogo' : 'Seguir eligiendo';
  resetCopy();
}
function save() {
  const ok = store(storageKey, JSON.stringify(order));
  refreshCount();
  if (dialog.open) renderOrder();
  if (!ok) $('#demo-note').textContent = 'Muestra sin envío. Tu navegador solo puede conservar la lista mientras esta pestaña siga abierta.';
}
function changeQuantity(event) {
  const button = event.target.closest('button[data-delta]');
  if (!button) return;
  const id = Number(button.closest('[data-item]').dataset.item);
  const p = productsById.get(id);
  const value = (order[id] || 0) + Number(button.dataset.delta);
  if (value > 0) order[id] = value;
  else delete order[id];
  const activeGrid = event.currentTarget;
  const wasFocused = document.activeElement === button;
  const catalogItem = grid.querySelector(`[data-item="${id}"]`);
  if (catalogItem) catalogItem.innerHTML = controls(p);
  save();
  if (wasFocused) {
    const item = activeGrid.querySelector(`[data-item="${id}"]`);
    const next = item?.querySelector(`[data-delta="${button.dataset.delta}"]`) || item?.querySelector('button') || activeGrid.querySelector('button') || $('#resume');
    next.focus({preventScroll:true});
  }
  $('#announcer').textContent = p.name + (value > 0 ? ', cantidad ' + value : ', se quitó del pedido');
}
[rows, grid].forEach(el => el.addEventListener('click', changeQuantity));
document.querySelectorAll('[data-open-order]').forEach(el => el.addEventListener('click', () => {
  closeMenu();
  renderOrder();
  dialog.showModal();
  dialog.scrollTop = 0;
}));
$('#close-order').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
});
$('#resume').addEventListener('click', () => dialog.close());
$('#clear-order').addEventListener('click', () => {
  $('#confirm-clear').hidden = false;
  $('#cancel-clear').focus();
});
$('#cancel-clear').addEventListener('click', () => {
  $('#confirm-clear').hidden = true;
  $('#clear-order').focus();
});
$('#yes-clear').addEventListener('click', () => {
  order = {};
  save();
  renderCatalog();
  $('#resume').focus();
});
function orderText() {
  const lines = selected().map(p => `• ${order[p.id]} x ${p.name} (${p.presentation})`);
  return ['Hola, quisiera consultar por este pedido de La Gentilezza.', '', ...lines, '', '¿Me confirman disponibilidad, precio y entrega?'].join('\n');
}
$('#copy-order').addEventListener('click', async () => {
  if (!selected().length) return;
  resetCopy();
  const text = orderText();
  try {
    await navigator.clipboard.writeText(text);
    if (text === orderText()) $('#copy-status').textContent = 'Pedido copiado. Ya podés pegarlo donde quieras.';
  } catch {
    if (text !== orderText()) return;
    $('#copy-fallback').hidden = false;
    $('#plain-order').value = text;
    $('#plain-order').focus();
    $('#plain-order').select();
  }
});
window.addEventListener('storage', event => {
  if (event.key !== storageKey) return;
  order = readOrder();
  refreshCount();
  renderCatalog();
  if (dialog.open) renderOrder();
});

function closeMenu() {
  head.classList.remove('expanded');
  menu.setAttribute('aria-expanded', 'false');
  menu.textContent = 'Menú';
}
menu.addEventListener('click', () => {
  if (head.classList.contains('expanded')) return closeMenu();
  head.classList.add('expanded');
  menu.setAttribute('aria-expanded', 'true');
  menu.textContent = 'Cerrar';
});
document.addEventListener('click', event => {
  if (!head.contains(event.target) || event.target.closest('a')) closeMenu();
});
document.addEventListener('focusin', event => {
  if (!head.contains(event.target) && head.classList.contains('expanded')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && head.classList.contains('expanded')) {
    closeMenu();
    menu.focus();
  }
});
window.matchMedia('(max-width: 850px)').addEventListener('change', closeMenu);

const mapButton = $('#toggle-map');
const mapPanel = $('#map');
mapButton.addEventListener('click', () => {
  const show = mapPanel.hidden;
  if (show && !mapPanel.firstChild) {
    const frame = document.createElement('iframe');
    frame.title = 'Colón 4100, Lomas del Mirador';
    frame.src = 'https://www.google.com/maps?q=-34.672203,-58.52224&z=16&output=embed';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    mapPanel.appendChild(frame);
  }
  mapPanel.hidden = !show;
  mapButton.setAttribute('aria-expanded', String(show));
  mapButton.textContent = show ? 'Ocultar mapa' : 'Ver mapa';
  if (show) mapPanel.scrollIntoView({block:'nearest'});
});

// Movimiento acotado al área visible de la portada.
const parallax = window.matchMedia('(min-width: 701px) and (prefers-reduced-motion: no-preference)');
const photo = $('.cover-photo');
const cover = $('.cover');
let framePending = false;
let height = cover.offsetHeight;
function paint() {
  framePending = false;
  const y = Math.max(0, window.scrollY);
  head.classList.toggle('scrolled', y > 42);
  photo.style.transform = parallax.matches ? 'translate3d(0,' + Math.min(height, y) * .15 + 'px,0)' : '';
}
function schedule() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(paint);
}
window.addEventListener('scroll', schedule, {passive:true});
window.addEventListener('resize', () => { height = cover.offsetHeight; schedule(); });
parallax.addEventListener('change', schedule);
window.addEventListener('pageshow', schedule);
paint();
renderCatalog();
refreshCount();
