/**
 * ALDURR COSMETICS — MAIN JS
 * Hero slider · Products · Testimonials · Mobile menu · Search
 */

'use strict';

/* =============================================
   SECURITY: Disable Right-Click & Inspect shortcuts
   =============================================*/
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
  // Block F12, Ctrl+Shift+I, Ctrl+U, Ctrl+Shift+J, Ctrl+Shift+C
  if (
    e.key === 'F12' ||
    (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key)) ||
    (e.ctrlKey && e.key === 'U')
  ) {
    e.preventDefault();
    return false;
  }
});

/* =============================================
   HERO SLIDER
   =============================================*/
let currentSlide = 0;
let sliderInterval;
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.slider-dots .dot');

function goToSlide(n) {
  slides[currentSlide].classList.remove('active');
  dots[currentSlide].classList.remove('active');
  currentSlide = (n + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  dots[currentSlide].classList.add('active');
}

function changeSlide(dir) {
  goToSlide(currentSlide + dir);
  resetInterval();
}

function resetInterval() {
  clearInterval(sliderInterval);
  sliderInterval = setInterval(() => changeSlide(1), 5000);
}

if (slides.length) {
  resetInterval();
}

/* =============================================
   RENDER PRODUCTS
   =============================================*/
function buildProductCard(prod) {
  const stars = '★'.repeat(prod.stars) + '☆'.repeat(5 - prod.stars);
  const swatchesHtml = (prod.swatches || []).map(c =>
    `<div class="swatch" style="background:${c}" title="${c}"></div>`
  ).join('');

  const badgeHtml = prod.badge
    ? `<span class="prod-badge ${prod.badge}">${prod.badge === 'new' ? 'جديد' : 'تخفيض'}</span>`
    : '';

  const oldPriceHtml = prod.oldPrice
    ? `<span class="prod-old">${prod.oldPrice} ريال</span>`
    : '';

  return `
    <article class="prod-card" data-id="${prod.id}">
      <div class="prod-img-wrap">
        <div class="prod-img-placeholder" style="background:${prod.bgColor}">${prod.emoji}</div>
        ${badgeHtml}
        <button
          class="prod-overlay"
          onclick="addToCart('${prod.id}')"
          aria-label="أضيفي ${prod.name} للسلة"
        >أضيفي للسلة 🛍</button>
        <button
          class="wish-btn"
          onclick="toggleWish(this, '${prod.id}')"
          aria-label="أضيفي للمفضلة"
          aria-pressed="false"
        >
          <svg viewBox="0 0 24 24">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z"/>
          </svg>
        </button>
      </div>
      <div class="prod-body">
        <div class="prod-stars" aria-label="${prod.stars} نجوم">${stars}</div>
        <p class="prod-name">${prod.name}</p>
        <p class="prod-shade">${prod.shade || ''}</p>
        <div class="prod-swatches" aria-label="الألوان المتاحة">${swatchesHtml}</div>
        <div class="prod-pricing">
          ${oldPriceHtml}
          <span class="prod-price">${prod.price} ريال</span>
        </div>
        <button
          class="add-to-cart-btn"
          onclick="addToCart('${prod.id}')"
        >أضيفي للسلة</button>
      </div>
    </article>
  `;
}

function renderProducts() {
  const lipsGrid = document.getElementById('lipsGrid');
  const cheeksGrid = document.getElementById('cheeksGrid');

  if (lipsGrid && PRODUCTS.lips) {
    lipsGrid.innerHTML = PRODUCTS.lips.map(buildProductCard).join('');
  }
  if (cheeksGrid && PRODUCTS.cheeks) {
    cheeksGrid.innerHTML = PRODUCTS.cheeks.map(buildProductCard).join('');
  }
}

/* =============================================
   ADD TO CART
   =============================================*/
function addToCart(productId) {
  // Find product in all categories
  const allProds = Object.values(PRODUCTS).flat();
  const prod = allProds.find(p => p.id === productId);
  if (!prod) return;

  Cart.add(prod);
  showToast('تمت الإضافة للسلة ✓', 'success');
}

/* =============================================
   WISHLIST
   =============================================*/
const wishlist = new Set(JSON.parse(localStorage.getItem('so_wishlist') || '[]'));

function toggleWish(btn, id) {
  const active = wishlist.has(id);
  if (active) {
    wishlist.delete(id);
    btn.classList.remove('active');
    btn.setAttribute('aria-pressed', 'false');
    showToast('تمت الإزالة من المفضلة');
  } else {
    wishlist.add(id);
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    showToast('تمت الإضافة للمفضلة ♥', 'success');
  }
  try {
    localStorage.setItem('so_wishlist', JSON.stringify([...wishlist]));
  } catch { }
}

/* =============================================
   TESTIMONIALS
   =============================================*/
let testiIndex = 0;
const TESTI_PER_PAGE = 3;

function renderTestimonials() {
  const track = document.getElementById('testiTrack');
  const dotsEl = document.getElementById('testiDots');
  if (!track || !TESTIMONIALS) return;

  track.innerHTML = TESTIMONIALS.map(t => `
    <div class="testi-card">
      <div class="testi-stars">${'★'.repeat(t.stars)}</div>
      <p class="testi-text">${t.text}</p>
      <div class="testi-user">
        <div class="testi-avatar">${t.initial}</div>
        <div>
          <p class="testi-name">${t.name}</p>
          <p class="testi-date">${t.date}</p>
        </div>
      </div>
    </div>
  `).join('');

  // Dots
  const pageCount = Math.ceil(TESTIMONIALS.length / TESTI_PER_PAGE);
  if (dotsEl) {
    dotsEl.innerHTML = Array.from({ length: pageCount }, (_, i) =>
      `<button class="dot ${i === 0 ? 'active' : ''}" onclick="goToTesti(${i})" aria-label="صفحة ${i + 1}"></button>`
    ).join('');
  }
}

function goToTesti(page) {
  const track = document.getElementById('testiTrack');
  const cards = track.querySelectorAll('.testi-card');
  const dotsEl = document.getElementById('testiDots');

  // Determine visible count based on screen
  const perPage = window.innerWidth < 700 ? 1 : 3;
  const offset = page * perPage;
  const cardW = cards[0] ? cards[0].offsetWidth + 19 : 0; // 19 = gap

  track.style.transform = `translateX(${offset * cardW * -1}px)`;
  testiIndex = page;

  dotsEl?.querySelectorAll('.dot').forEach((d, i) => {
    d.classList.toggle('active', i === page);
  });
}

/* =============================================
   SEARCH
   =============================================*/
function toggleSearch() {
  const bar = document.getElementById('searchBar');
  const open = bar.hidden;
  bar.hidden = !open;
  if (open) {
    document.getElementById('searchInput')?.focus();
  }
}

function doSearch() {
  const q = document.getElementById('searchInput')?.value.trim();
  if (!q) return;
  // Redirect to category page with query param
  window.location.href = `category.html?q=${encodeURIComponent(q)}`;
}

document.getElementById('searchInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') doSearch();
  if (e.key === 'Escape') toggleSearch();
});

/* =============================================
   MOBILE MENU
   =============================================*/
let menuOpen = false;
let mobileMenu = null;

function toggleMenu() {
  menuOpen = !menuOpen;
  const btn = document.getElementById('hamburgerBtn');
  btn.classList.toggle('open', menuOpen);
  btn.setAttribute('aria-expanded', menuOpen);

  if (menuOpen) {
    if (!mobileMenu) mobileMenu = createMobileMenu();
    document.body.appendChild(mobileMenu);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => mobileMenu.classList.add('open'));
  } else {
    mobileMenu?.classList.remove('open');
    setTimeout(() => mobileMenu?.remove(), 350);
    document.body.style.overflow = '';
  }
}

function createMobileMenu() {
  const overlay = document.createElement('div');
  overlay.className = 'cart-overlay';
  overlay.style.zIndex = '1500';
  overlay.onclick = toggleMenu;
  document.body.appendChild(overlay);

  const menu = document.createElement('nav');
  menu.className = 'mobile-menu';
  menu.setAttribute('role', 'navigation');
  menu.innerHTML = `
    <div class="mobile-menu-logo"><img src="logo.png" alt="ALDURR Cosmetics logo" class="mobile-logo-img"><span>ALDURR</span> Cosmetics</div>
    <a href="index.html">الصفحة الرئيسية</a>
    <a href="category.html?cat=lips">الشفاه</a>
    <a href="category.html?cat=cheeks">الخدود</a>
    <a href="category.html?cat=eyes">العيون</a>
    <a href="category.html?cat=tools">الفرش والأدوات</a>
    <a href="category.html?cat=gifts">فن الإهداء</a>
    <a href="category.html?cat=deals" class="deals">🔥 مجموعات توفيرية</a>
    <a href="account.html" style="margin-top:1rem">حسابي</a>
    <a href="wishlist.html">قائمة الأمنيات</a>
    <a href="contact.html">تواصلي معنا</a>
  `;

  // Remove overlay when menu opens
  menu.addEventListener('click', e => {
    if (e.target.tagName === 'A') overlay.remove();
  });

  return menu;
}

/* =============================================
   STICKY HEADER SHADOW
   =============================================*/
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header?.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

/* =============================================
   TOAST
   =============================================*/
let toastTimer;

function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.className = 'toast';
  }, 2800);
}

/* =============================================
   SMOOTH ANCHOR SCROLL
   =============================================*/
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* =============================================
   INIT
   =============================================*/
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderTestimonials();
});
