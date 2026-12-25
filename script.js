/* ==========================================================================
   Кофейня «Пример» – вся логика сайта (script.js)
   --------------------------------------------------------------------------
   АРХИТЕКТУРА БЕЗОПАСНОСТИ (реализуется на сервере, здесь – контракт):
   - Цены, остатки и итоги сервер вычисляет сам (БД), фронт их лишь показывает.
     В формы цены не передаются: только id товара и количество (если появится
     форма заказа).
   - Кол-во валидируется дважды: здесь (целое 1..20) и на сервере (обязательно).
   - Роль пользователя назначает только сервер при логине; из форм не принимается.
   - /admin доступен после серверной проверки пароля и сессии (см. README).
   - Любой пользовательский ввод при выводе экранируется (escapeHtml ниже).
   - API-ключи хранятся только в .env на сервере, в браузер не попадают.
   ========================================================================== */

'use strict';

/* ---------- Данные каталога (в проде приходят с сервера /api/products) ---------- */

const PRODUCTS = [
  { id: 'espresso',    name: 'Эспрессо',        price: 150, volume: '60 мл',  category: 'classic',
    img: 'images/espresso.jpg',
    desc: 'Двойная порция арабики, 25 секунд экстракции. Плотный, с карамельной горчинкой – база для всех наших рецептов.' },
  { id: 'americano',   name: 'Американо',       price: 170, volume: '250 мл', category: 'classic',
    img: 'images/americano.jpg',
    desc: 'Эспрессо с горячей водой 1:4. Мягче эспрессо, без кислотности – кофе на весь разговор.' },
  { id: 'latte',       name: 'Латте',           price: 290, volume: '300 мл', category: 'milk',
    img: 'images/latte.jpg',
    desc: 'Эспрессо, молоко 3,2% и ложка пены. Самый молочный напиток в меню – тем, кто любит мягкий вкус.' },
  { id: 'cappuccino',  name: 'Капучино',        price: 270, volume: '180 мл', category: 'milk',
    img: 'images/cappuccino.jpg',
    desc: 'Классика 1:1:1 – эспрессо, молоко, плотная пена. Пену взбиваем сухую, чтобы держалась.' },
  { id: 'macchiato',   name: 'Маккиато',        price: 210, volume: '90 мл',  category: 'milk',
    img: 'images/macchiato.jpg',
    desc: 'Эспрессо с чайной ложкой молочной пены. Для тех, кому латте – слишком много молока.' },
  { id: 'mocha',       name: 'Мокко',           price: 310, volume: '250 мл', category: 'milk',
    img: 'images/mocha.jpg',
    desc: 'Эспрессо, шоколадный сироп и молоко. Сладкий, но не приторный – как горячий десерт.' },
  { id: 'flat-white',  name: 'Флэт уайт',       price: 300, volume: '160 мл', category: 'milk',
    img: 'images/flat-white.jpg',
    desc: 'Двойной эспрессо и тонкий слой микропены. Кофейный вкус ярче, чем в капучино.' },
  { id: 'corretto',    name: 'Корретто',        price: 330, volume: '70 мл',  category: 'special',
    img: 'images/corretto.jpg',
    desc: 'Эспрессо с 20 мл итальянского ликёра. Только для гостей 18+.' },
  { id: 'glace',       name: 'Глясе',           price: 320, volume: '150 мл', category: 'cold',
    img: 'images/glace.jpg',
    desc: 'Эспрессо и шарик сливочного мороженого. Подаём в стеклянном бокале, с ложкой.' },
  { id: 'frappe',      name: 'Фраппе',          price: 330, volume: '300 мл', category: 'cold',
    img: 'images/frappe.jpg',
    desc: 'Эспрессо, лёд и молоко, взбитые до пены. Самый холодный способ взбодриться.' },
  { id: 'raf',         name: 'Раф',             price: 340, volume: '250 мл', category: 'milk',
    img: 'images/raf.jpg',
    desc: 'Эспрессо, сливки 11% и ванильный сироп, взбитые паром. Придуман в Москве – готовим по канону.' },
  { id: 'irish-coffee', name: 'Айриш кофе',     price: 390, volume: '180 мл', category: 'special',
    img: 'images/irish-coffee.jpg',
    desc: 'Эспрессо, ирландский виски и взбитые сливки. Только для гостей 18+.' },
  { id: 'vienna',      name: 'Венский кофе',    price: 320, volume: '180 мл', category: 'milk',
    img: 'images/vienna.jpg',
    desc: 'Эспрессо со шапкой взбитых сливок. Пить нужно, не перемешивая – так задумано в Вене.' },
  { id: 'freddo',      name: 'Фреддо',          price: 340, volume: '250 мл', category: 'cold',
    img: 'images/freddo.jpg',
    desc: 'Эспрессо, лёд и карамельный сироп, взбитые в шейкере. Холодный, с карамельным послевкусием.' },
  { id: 'bicerin',     name: 'Бичерин',         price: 350, volume: '120 мл', category: 'special',
    img: 'images/bicerin.jpg',
    desc: 'Туринский рецепт: эспрессо, шоколад и сливки тремя слоями. Не перемешиваем.' },
  { id: 'galao',       name: 'Галао',           price: 280, volume: '200 мл', category: 'milk',
    img: 'images/galao.jpg',
    desc: 'Португальский кофе с молоком и пеной. Мягче латте, подаём в высоком стакане.' }
];

const ALT_TEXTS = {
  'espresso':      'Стакан двойного эспрессо с золотистой пенкой',
  'americano':     'Стакан американо – эспрессо, разбавленный горячей водой',
  'latte':         'Высокий стакан латте со слоями эспрессо, молока и молочной пены',
  'cappuccino':    'Стакан капучино с толстым слоем молочной пены и корицей',
  'macchiato':     'Стакан маккиато – эспрессо с чайной ложкой молочной пены',
  'mocha':         'Стакан мокко с шоколадом, молоком и взбитой пеной',
  'flat-white':    'Стакан флэт уайта – двойной эспрессо с тонкой микропеной',
  'corretto':      'Стакан корретто – эспрессо с добавлением ликёра',
  'glace':         'Стакан глясе: шарик мороженого поверх эспрессо',
  'frappe':        'Стакан фраппе со льдом, молоком и кофейной пеной',
  'raf':           'Стакан рафа – эспрессо, сливки и ванильный сироп, взбитые паром',
  'irish-coffee':  'Стакан айриш кофе со взбитыми сливками и виски',
  'vienna':        'Стакан венского кофе со шапкой взбитых сливок',
  'freddo':        'Стакан фреддо – эспрессо со льдом и карамельным сиропом',
  'bicerin':       'Стакан бичерина: слои эспрессо, шоколада и взбитых сливок',
  'galao':         'Стакан галао – португальский кофе с молоком и пеной'
};

const CATEGORY_LABELS = {
  classic: 'Классика',
  milk:    'Молочные',
  cold:    'Холодные',
  special: 'Особые'
};

/* ---------- Валидация количества (дублируется на сервере) ---------- */

const MAX_QTY = 20;
function normalizeQty(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 1;
  return Math.min(MAX_QTY, Math.max(1, Math.trunc(n)));
}

/* ---------- Экранирование вывода (защита от XSS) ---------- */

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

const formatPrice = rubles => new Intl.NumberFormat('ru-RU').format(rubles) + ' ₽';

/* ---------- Cookie-хелперы ---------- */

function setCookie(name, value, days) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

/* ---------- Тосты ---------- */

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-shown');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 2600);
}

/* ---------- Фокус в диалогах ---------- */

let lastFocused = null;

function openDialog(el) {
  lastFocused = document.activeElement;
  el.hidden = false;
  document.body.style.overflow = 'hidden';
  const focusable = el.querySelector('button, [href], input, select, textarea');
  if (focusable) focusable.focus();
}

function closeDialog(el) {
  el.hidden = true;
  document.body.style.overflow = '';
  if (lastFocused) lastFocused.focus();
}

function initDialogs() {
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.close);
      if (target) closeDialog(target);
    });
  });

  document.querySelectorAll('[data-open]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.open);
      if (target) openDialog(target);
    });
  });

  // Клик по тёмному фону модалки закрывает её
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', e => {
      if (e.target === modal) closeDialog(modal);
    });
  });

  // Esc закрывает открытые окна, Tab остаётся внутри диалога
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal:not([hidden])').forEach(closeDialog);
      return;
    }
    if (e.key !== 'Tab') return;
    const dialog = document.querySelector('.modal:not([hidden])');
    if (!dialog) return;
    const focusables = [...dialog.querySelectorAll('button, [href], input, select, textarea')]
      .filter(el => !el.disabled && el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });
}

/* ---------- Каталог ---------- */

function initCatalog() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  let activeFilter = 'all';
  let sortMode = 'default';

  function visibleProducts() {
    let list = activeFilter === 'all'
      ? [...PRODUCTS]
      : PRODUCTS.filter(p => p.category === activeFilter);

    if (sortMode === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortMode === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sortMode === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    return list;
  }

  function render() {
    const list = visibleProducts();
    grid.innerHTML = list.map(p => `
      <article class="product-card">
        <figure class="product-media">
          <img src="${escapeHtml(p.img)}" alt="${escapeHtml(ALT_TEXTS[p.id] || p.name)}"
               width="480" height="480" loading="lazy">
          <span class="product-tag">${escapeHtml(CATEGORY_LABELS[p.category])}</span>
        </figure>
        <div class="product-body">
          <h3>${escapeHtml(p.name)}</h3>
          <p class="product-desc">${escapeHtml(p.desc)}</p>
          <div class="product-meta">
            <span class="product-price">${formatPrice(p.price)}</span>
            <span class="product-volume">${escapeHtml(p.volume)}</span>
          </div>
        </div>
      </article>`).join('');

    document.getElementById('catalog-empty').hidden = list.length > 0;

    const label = activeFilter === 'all' ? '' : ` в категории «${CATEGORY_LABELS[activeFilter]}»`;
    document.getElementById('filter-status').textContent =
      `Показано ${list.length} ${plural(list.length)}${label}`;
  }

  function plural(n) {
    const mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'напиток';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'напитка';
    return 'напитков';
  }

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      render();
    });
  });

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      sortMode = sortSelect.value;
      render();
    });
  }

  render();
}

/* ---------- Мобильное меню ---------- */

function initNav() {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.querySelector('.sr-only').textContent = open ? 'Закрыть меню' : 'Открыть меню';
  });

  nav.addEventListener('click', e => {
    if (e.target.closest('a')) {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.querySelector('.sr-only').textContent = 'Открыть меню';
    }
  });
}

/* ---------- Cookie-баннер ---------- */

function initCookies() {
  const banner = document.getElementById('cookie-banner');
  if (!banner) return;

  const saved = getCookie('cookie_consent');

  function showBanner() {
    banner.hidden = false;
  }

  if (!saved) showBanner();

  banner.querySelectorAll('[data-consent]').forEach(btn => {
    btn.addEventListener('click', () => {
      setCookie('cookie_consent', btn.dataset.consent, 365);
      banner.hidden = true;
      showToast(btn.dataset.consent === 'all'
        ? 'Спасибо, выбор сохранён'
        : 'Сохранены только необходимые cookie');
    });
  });

  document.querySelectorAll('[data-open-cookie-settings]').forEach(btn => {
    btn.addEventListener('click', showBanner);
  });
}

/* ---------- Формы ---------- */

function setError(input, errorEl, message) {
  if (message) {
    input.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    input.removeAttribute('aria-invalid');
    errorEl.textContent = '';
    errorEl.hidden = true;
  }
}

function emailIsValid(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function bindFieldLive(form) {
  if (!form) return;
  form.querySelectorAll('input, textarea').forEach(input => {
    const errorEl = document.getElementById(input.getAttribute('aria-describedby'));
    if (!errorEl) return;
    input.addEventListener('input', () => setError(input, errorEl, ''));
    input.addEventListener('change', () => setError(input, errorEl, ''));
  });
}

function initForms() {
  bindFieldLive(document.getElementById('newsletter-form'));
  bindFieldLive(document.getElementById('unsubscribe-form'));

  /* ----- Рассылка ----- */
  const newsletter = document.getElementById('newsletter-form');
  if (newsletter) {
    newsletter.addEventListener('submit', e => {
      e.preventDefault();
      const email = document.getElementById('nl-email');
      const consent = document.getElementById('nl-consent');
      let ok = true;

      if (!emailIsValid(email.value)) {
        setError(email, document.getElementById('nl-email-error'), 'Проверьте адрес почты: например, name@example.ru.');
        ok = false;
      }
      if (!consent.checked) {
        setError(consent, document.getElementById('nl-consent-error'), 'Подписка работает только с согласием на обработку email.');
        ok = false;
      }
      if (!ok) return;

      newsletter.reset();
      const success = document.getElementById('nl-success');
      success.textContent = 'Готово! Адрес добавлен в список рассылки. Отписаться можно в один клик – в каждом письме и на сайте.';
      success.hidden = false;
    });
  }

  /* ----- Отписка ----- */
  const unsub = document.getElementById('unsubscribe-form');
  if (unsub) {
    unsub.addEventListener('submit', e => {
      e.preventDefault();
      const email = document.getElementById('unsub-email');
      if (!emailIsValid(email.value)) {
        setError(email, document.getElementById('unsub-error'), 'Проверьте адрес почты.');
        return;
      }
      unsub.reset();
      const success = document.getElementById('unsub-success');
      success.textContent = 'Готово. Адрес удалён из списка рассылки – письма больше не придут.';
      success.hidden = false;
    });
  }
}


/* ---------- Снег в шапке (все страницы) ----------
   Создаёт контейнер .header-snow внутри header и заполняет его хлопьями.
   Снег виден только в области шапки (overflow: hidden), не перекрывает
   кликабельные зоны (pointer-events: none). Позиции и скорость задаёт JS,
   движение анимирует CSS (animation flake-fall) – низкая нагрузка на CPU.
   Интенсивность снижается на мобильных; на очень узких экранах и при
   prefers-reduced-motion снег полностью скрыт через CSS (display: none). */

function initHeaderSnow() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (header.querySelector('.header-snow')) return;

  const snow = document.createElement('div');
  snow.className = 'header-snow';
  snow.setAttribute('aria-hidden', 'true');

  const isMobile = window.matchMedia('(max-width: 760px)').matches;
  const COUNT = isMobile ? 10 : 18;   // умеренная плотность

  for (let i = 0; i < COUNT; i++) {
    const flake = document.createElement('span');
    flake.className = 'flake';

    const size = 2 + Math.random() * 3;          // 2–5 px
    flake.style.width = size + 'px';
    flake.style.height = size + 'px';
    flake.style.left = (Math.random() * 100) + '%';
    flake.style.opacity = (0.45 + Math.random() * 0.4).toFixed(2);

    const duration = 9 + Math.random() * 7;      // 9–16 с, спокойное падение
    const delay = -(Math.random() * duration);   // равномерное заполнение сразу
    flake.style.animationDuration = duration + 's';
    flake.style.animationDelay = delay + 's';
    flake.style.setProperty('--drift', ((Math.random() * 36 - 18).toFixed(0)) + 'px');

    snow.appendChild(flake);
  }

  header.appendChild(snow);
}

/* ---------- Инициализация ---------- */

document.addEventListener('DOMContentLoaded', () => {
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  initCatalog();
  initNav();
  initCookies();
  initForms();
  initDialogs();
  initHeaderSnow();
});
