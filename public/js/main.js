/* ==========================================
   NatureVista – Main JavaScript
   All UI interactions, cart, animations
   ========================================== */

'use strict';

/* ---------- LOADER ---------- */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 1800);
});

/* ---------- CUSTOM CURSOR ---------- */
const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursor-dot');

document.addEventListener('mousemove', (e) => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
  cursorDot.style.left = e.clientX + 'px';
  cursorDot.style.top = e.clientY + 'px';
});

document.querySelectorAll('a, button, .product-card, .ingredient-card').forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('cursor-grow'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('cursor-grow'));
});

/* ---------- NAV SCROLL ---------- */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

/* ---------- MOBILE NAV ---------- */
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
navToggle.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
  const spans = navToggle.querySelectorAll('span');
  const isOpen = mobileMenu.classList.contains('open');
  spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px, 5px)' : '';
  spans[1].style.opacity = isOpen ? '0' : '1';
  spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px, -5px)' : '';
});
document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    navToggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

/* ---------- REVEAL ON SCROLL ---------- */
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => revealObserver.observe(el));

/* ---------- PRODUCTS ---------- */
let cart = JSON.parse(localStorage.getItem('nv_cart') || '[]');
let currentFilter = 'all';

function renderProducts(filter = 'all') {
  const grid = document.getElementById('productsGrid');
  const filtered = filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === filter);
  
  grid.innerHTML = filtered.map((p, i) => `
    <div class="product-card" style="animation-delay: ${i * 0.08}s" data-id="${p.id}">
      <div class="product-img" style="background: ${p.bgColor}">
        <div class="product-img-inner">
          <span class="product-emoji">${p.emoji}</span>
        </div>
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        <button class="product-wishlist" aria-label="Wishlist">♡</button>
      </div>
      <div class="product-info">
        <div class="product-category">${p.category.charAt(0).toUpperCase() + p.category.slice(1)} Care</div>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-desc">${p.description}</p>
        <div class="product-footer">
          <div class="product-price">
            ₹${p.price.toLocaleString('en-IN')}
            ${p.originalPrice ? `<small style="font-size:0.75rem;color:#9b7d64;text-decoration:line-through;margin-left:6px">₹${p.originalPrice}</small>` : ''}
          </div>
          <button class="add-to-cart" data-id="${p.id}" aria-label="Add to cart">+</button>
        </div>
      </div>
    </div>
  `).join('');

  // Re-attach add-to-cart events
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(parseInt(btn.dataset.id));
    });
  });

  // Wishlist hearts
  document.querySelectorAll('.product-wishlist').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      btn.textContent = btn.textContent === '♡' ? '♥' : '♡';
      btn.style.color = btn.textContent === '♥' ? '#c0392b' : '';
    });
  });
}

/* ---------- FILTER TABS ---------- */
document.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.filter;
    renderProducts(currentFilter);
  });
});

renderProducts();

/* ---------- CART LOGIC ---------- */
function saveCart() {
  localStorage.setItem('nv_cart', JSON.stringify(cart));
  updateCartUI();
}

function addToCart(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, name: product.name, price: product.price, emoji: product.emoji, qty: 1 });
  }
  saveCart();
  showToast(`✓ ${product.name} added to cart`);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
}

function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else saveCart();
}

function updateCartUI() {
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById('cartCount').textContent = count;
  
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  document.getElementById('cartTotal').textContent = `₹${total.toLocaleString('en-IN')}`;

  const cartItemsEl = document.getElementById('cartItems');
  const cartFooter = document.getElementById('cartFooter');

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <span>🌿</span>
        <p>Your cart is empty</p>
        <a href="#products" class="btn-primary small" id="cartShopLink">Start Shopping</a>
      </div>`;
    cartFooter.style.display = 'none';
    document.getElementById('cartShopLink')?.addEventListener('click', closeCart);
  } else {
    cartFooter.style.display = 'block';
    cartItemsEl.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item-img">${item.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</div>
          <div class="cart-item-qty">
            <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
            <span class="cart-item-remove" data-id="${item.id}">Remove</span>
          </div>
        </div>
      </div>`).join('');

    document.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id);
        updateQty(id, btn.dataset.action === 'inc' ? 1 : -1);
      });
    });
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id)));
    });
  }
}

/* ---------- CART DRAWER ---------- */
function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
document.getElementById('cartOverlay').addEventListener('click', closeCart);
document.getElementById('checkoutBtn').addEventListener('click', () => {
  showToast('🌿 Redirecting to checkout…');
  setTimeout(closeCart, 1500);
});

// Init cart UI
updateCartUI();

/* ---------- TOAST ---------- */
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ---------- TESTIMONIALS SLIDER ---------- */
const track = document.getElementById('testimonialsTrack');
const cards = track.querySelectorAll('.testimonial-card');
const dotsContainer = document.getElementById('testiDots');
let currentSlide = 0;
let autoSlide;

cards.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.style.cssText = `width:8px;height:8px;border-radius:50%;border:none;background:${i===0?'var(--earth)':'var(--nude)'};transition:all 0.3s;cursor:pointer;`;
  dot.addEventListener('click', () => goToSlide(i));
  dotsContainer.appendChild(dot);
});
dotsContainer.style.cssText = 'display:flex;justify-content:center;gap:8px;margin-top:28px;';

function goToSlide(i) {
  currentSlide = i;
  const cardWidth = cards[0].offsetWidth + 28;
  track.scrollTo({ left: cardWidth * i, behavior: 'smooth' });
  dotsContainer.querySelectorAll('button').forEach((d, j) => {
    d.style.background = j === i ? 'var(--earth)' : 'var(--nude)';
    d.style.width = j === i ? '24px' : '8px';
  });
}

function startAutoSlide() {
  autoSlide = setInterval(() => {
    currentSlide = (currentSlide + 1) % cards.length;
    goToSlide(currentSlide);
  }, 4000);
}

startAutoSlide();
track.addEventListener('mouseenter', () => clearInterval(autoSlide));
track.addEventListener('mouseleave', startAutoSlide);

/* ---------- NEWSLETTER ---------- */
document.getElementById('newsletterForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const email = document.getElementById('emailInput').value;
  const msg = document.getElementById('newsletterMsg');
  msg.textContent = `✓ Thank you! We'll keep ${email} in the loop.`;
  this.reset();
  showToast('✓ Subscribed successfully!');
});

/* ---------- CONTACT FORM ---------- */
document.getElementById('contactForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const msg = document.getElementById('formMsg');
  msg.textContent = '✓ Message sent! We\'ll get back to you within 24 hours.';
  this.reset();
  showToast('✓ Message sent successfully!');
});

/* ---------- SMOOTH SCROLL ---------- */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ---------- PARALLAX HERO ---------- */
window.addEventListener('scroll', () => {
  const scrolled = window.scrollY;
  const heroOrbs = document.querySelectorAll('.hero-orb');
  heroOrbs.forEach((orb, i) => {
    orb.style.transform = `translateY(${scrolled * (i === 0 ? 0.3 : -0.2)}px)`;
  });
});

console.log('🌿 NatureVista loaded — Pure botanical beauty.');
