/**
 * FreshCart — Main Application (Agent 3 + Agent 4)
 * Handles rendering, state, routing, and user interactions.
 */
(function () {
  'use strict';

  // ─── State ─────────────────────────────────────────────
  let state = {
    products: [],
    cart: { items: [], total: 0, itemCount: 0 },
    categories: [],
    activeCategory: 'all',
    searchQuery: '',
  };

  // ─── DOM refs ──────────────────────────────────────────
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const els = {
    grid: $('#products-grid'),
    catScroll: $('#category-scroll'),
    sectionTitle: $('#section-title'),
    productCount: $('#product-count'),
    emptyState: $('#empty-state'),
    cartBadge: $('#cart-badge'),
    cartBody: $('#cart-body'),
    cartFooter: $('#cart-footer'),
    cartTotal: $('#cart-total'),
    cartGrandTotal: $('#cart-grand-total'),
    cartOverlay: $('#cart-overlay'),
    cartDrawer: $('#cart-drawer'),
    checkoutOverlay: $('#checkout-overlay'),
    checkoutForm: $('#checkout-form'),
    checkoutSummary: $('#checkout-summary'),
    confirmOverlay: $('#confirmation-overlay'),
    confirmContent: $('#confirmation-content'),
    ordersOverlay: $('#orders-overlay'),
    ordersBody: $('#orders-body'),
    searchInput: $('#search-input'),
    toastContainer: $('#toast-container'),
  };

  // ─── Init ──────────────────────────────────────────────
  async function init() {
    await Promise.all([loadProducts(), loadCart(), loadCategories()]);
    bindEvents();
  }

  // ─── Data Loading ──────────────────────────────────────
  async function loadProducts() {
    try {
      const data = await API.getProducts(state.activeCategory, state.searchQuery);
      state.products = data.products;
      renderProducts();
    } catch (e) { console.error('Failed to load products', e); }
  }

  async function loadCart() {
    try {
      const data = await API.getCart();
      state.cart = data;
      renderCartBadge();
    } catch (e) { console.error('Failed to load cart', e); }
  }

  async function loadCategories() {
    try {
      state.categories = await API.getCategories();
      renderCategories();
    } catch (e) { console.error('Failed to load categories', e); }
  }

  // ─── Render: Products ─────────────────────────────────
  function renderProducts() {
    const prods = state.products;
    els.emptyState.style.display = prods.length === 0 ? 'block' : 'none';
    els.grid.style.display = prods.length === 0 ? 'none' : 'grid';
    els.productCount.textContent = `${prods.length} item${prods.length !== 1 ? 's' : ''}`;

    els.grid.innerHTML = prods.map((p, i) => `
      <div class="product-card" style="animation-delay:${i * .04}s" data-id="${p.id}">
        <div class="product-card-top">
          <span class="product-emoji">${p.emoji}</span>
          <span class="product-badge">⭐ ${p.rating}</span>
        </div>
        <div class="product-card-body">
          <div class="product-category">${p.category}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-desc">${p.description}</div>
          <div class="product-footer">
            <div class="product-price">$${p.price.toFixed(2)} <span class="product-unit">/${p.unit}</span></div>
            <button class="add-to-cart-btn" data-product-id="${p.id}" id="add-btn-${p.id}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // ─── Render: Categories ────────────────────────────────
  function renderCategories() {
    els.catScroll.innerHTML = state.categories.map(c => `
      <button class="cat-pill${c.id === state.activeCategory ? ' active' : ''}"
              data-category="${c.id}" id="cat-${c.id}">
        <span class="cat-emoji">${c.emoji}</span>
        ${c.name}
      </button>
    `).join('');
  }

  // ─── Render: Cart Badge ────────────────────────────────
  function renderCartBadge() {
    els.cartBadge.textContent = state.cart.itemCount;
    els.cartBadge.classList.toggle('empty', state.cart.itemCount === 0);
  }

  // ─── Render: Cart Drawer ───────────────────────────────
  function renderCartDrawer() {
    const { items, total } = state.cart;

    if (items.length === 0) {
      els.cartBody.innerHTML = `
        <div class="cart-empty">
          <span class="cart-empty-emoji">🛒</span>
          <h3>Your cart is empty</h3>
          <p>Browse our products and add items to get started!</p>
        </div>`;
      els.cartFooter.style.display = 'none';
      return;
    }

    els.cartFooter.style.display = 'block';
    els.cartTotal.textContent = `$${total.toFixed(2)}`;
    els.cartGrandTotal.textContent = `$${total.toFixed(2)}`;

    els.cartBody.innerHTML = items.map(item => `
      <div class="cart-item" data-product-id="${item.productId}">
        <div class="cart-item-emoji">${item.product.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.product.name}</div>
          <div class="cart-item-price">$${item.product.price.toFixed(2)} / ${item.product.unit}</div>
          <div class="cart-item-actions">
            <button class="qty-btn qty-minus" data-product-id="${item.productId}">−</button>
            <span class="cart-item-qty">${item.quantity}</span>
            <button class="qty-btn qty-plus" data-product-id="${item.productId}">+</button>
            <button class="cart-item-remove" data-product-id="${item.productId}">Remove</button>
          </div>
        </div>
        <div class="cart-item-subtotal">$${item.subtotal.toFixed(2)}</div>
      </div>
    `).join('');
  }

  // ─── Render: Checkout Summary ──────────────────────────
  function renderCheckoutSummary() {
    const { items, total } = state.cart;
    els.checkoutSummary.innerHTML = `
      <div class="checkout-summary-title">Order Summary</div>
      ${items.map(i => `
        <div class="checkout-summary-row">
          <span>${i.product.emoji} ${i.product.name} × ${i.quantity}</span>
          <span>$${i.subtotal.toFixed(2)}</span>
        </div>`).join('')}
      <div class="checkout-summary-row checkout-summary-total">
        <span>Total</span>
        <span>$${total.toFixed(2)}</span>
      </div>`;
  }

  // ─── Render: Order Confirmation ────────────────────────
  function renderConfirmation(order) {
    const eta = new Date(order.estimatedDelivery).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    els.confirmContent.innerHTML = `
      <span class="confirm-icon">🎉</span>
      <h2 class="confirm-title">Order Placed!</h2>
      <p class="confirm-sub">Thank you for your order. Your groceries are on the way!</p>
      <div class="confirm-order-id">Order #${order.id}</div>
      <p class="confirm-sub" style="margin-bottom:8px;">
        ${order.items.map(i => i.emoji).join(' ')}
      </p>
      <p class="confirm-sub">Estimated delivery by <strong>${eta}</strong></p>
      <button class="confirm-btn" id="confirm-done-btn">Continue Shopping</button>`;
    els.confirmOverlay.style.display = 'flex';
    $('#confirm-done-btn').addEventListener('click', () => {
      els.confirmOverlay.style.display = 'none';
    });
  }

  // ─── Render: Orders ────────────────────────────────────
  async function renderOrders() {
    try {
      const data = await API.getOrders();
      if (data.orders.length === 0) {
        els.ordersBody.innerHTML = `
          <div class="orders-empty">
            <span class="orders-empty-emoji">📦</span>
            <h3>No orders yet</h3>
            <p>Place your first order to see it here.</p>
          </div>`;
        return;
      }
      els.ordersBody.innerHTML = data.orders.map(o => {
        const date = new Date(o.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        return `
          <div class="order-card">
            <div class="order-card-header">
              <span class="order-id">Order #${o.id}</span>
              <span class="order-status">${o.status}</span>
            </div>
            <div class="order-items-preview">${o.items.map(i => `<span>${i.emoji}</span>`).join('')}</div>
            <div class="order-card-footer">
              <span>${date}</span>
              <span class="order-total-value">$${o.total.toFixed(2)}</span>
            </div>
          </div>`;
      }).join('');
    } catch (e) { console.error('Failed to load orders', e); }
  }

  // ─── Cart Operations ──────────────────────────────────
  async function addToCart(productId) {
    try {
      const data = await API.addToCart(productId);
      state.cart = data.cart;
      renderCartBadge();
      toast('✅', data.message);
      // Button feedback
      const btn = $(`#add-btn-${productId}`);
      if (btn) {
        btn.classList.add('added');
        btn.querySelector('span').textContent = 'Added!';
        setTimeout(() => {
          btn.classList.remove('added');
          btn.querySelector('span').textContent = 'Add';
        }, 1200);
      }
    } catch (e) { toast('⚠️', e.message); }
  }

  async function updateQty(productId, delta) {
    const item = state.cart.items.find(i => i.productId === productId);
    if (!item) return;
    const newQty = item.quantity + delta;
    try {
      if (newQty <= 0) {
        const data = await API.removeFromCart(productId);
        state.cart = data.cart;
      } else {
        const data = await API.updateCartItem(productId, newQty);
        state.cart = data.cart;
      }
      renderCartBadge();
      renderCartDrawer();
    } catch (e) { toast('⚠️', e.message); }
  }

  async function removeItem(productId) {
    try {
      const data = await API.removeFromCart(productId);
      state.cart = data.cart;
      renderCartBadge();
      renderCartDrawer();
      toast('🗑️', 'Item removed');
    } catch (e) { toast('⚠️', e.message); }
  }

  async function clearCart() {
    try {
      const data = await API.clearCart();
      state.cart = data.cart;
      renderCartBadge();
      renderCartDrawer();
      toast('🗑️', 'Cart cleared');
    } catch (e) { toast('⚠️', e.message); }
  }

  // ─── Cart Drawer Toggle ────────────────────────────────
  function openCart() {
    renderCartDrawer();
    els.cartOverlay.classList.add('open');
    els.cartDrawer.classList.add('open');
  }
  function closeCart() {
    els.cartOverlay.classList.remove('open');
    els.cartDrawer.classList.remove('open');
  }

  // ─── Toast ─────────────────────────────────────────────
  function toast(emoji, message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="toast-emoji">${emoji}</span>${message}`;
    els.toastContainer.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2500);
  }

  // ─── Event Binding (Agent 4 Integration) ───────────────
  let searchTimer;
  function bindEvents() {
    // Product grid: add to cart
    els.grid.addEventListener('click', (e) => {
      const btn = e.target.closest('.add-to-cart-btn');
      if (btn) addToCart(parseInt(btn.dataset.productId));
    });

    // Category pills
    els.catScroll.addEventListener('click', (e) => {
      const pill = e.target.closest('.cat-pill');
      if (!pill) return;
      state.activeCategory = pill.dataset.category;
      renderCategories();
      const cat = state.categories.find(c => c.id === state.activeCategory);
      els.sectionTitle.textContent = cat ? cat.name : 'All Items';
      loadProducts();
    });

    // Search
    els.searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      state.searchQuery = e.target.value.trim();
      searchTimer = setTimeout(loadProducts, 300);
    });

    // Keyboard shortcut: / to focus search
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== els.searchInput) {
        e.preventDefault();
        els.searchInput.focus();
      }
      if (e.key === 'Escape') {
        closeCart();
        els.checkoutOverlay.style.display = 'none';
        els.confirmOverlay.style.display = 'none';
        els.ordersOverlay.style.display = 'none';
      }
    });

    // Cart button
    $('#cart-btn').addEventListener('click', openCart);
    $('#cart-close').addEventListener('click', closeCart);
    els.cartOverlay.addEventListener('click', closeCart);

    // Cart body interactions (delegated)
    els.cartBody.addEventListener('click', (e) => {
      const pid = parseInt(e.target.dataset.productId);
      if (!pid) return;
      if (e.target.classList.contains('qty-plus')) updateQty(pid, 1);
      else if (e.target.classList.contains('qty-minus')) updateQty(pid, -1);
      else if (e.target.classList.contains('cart-item-remove')) removeItem(pid);
    });

    // Clear cart
    $('#clear-cart-btn').addEventListener('click', clearCart);

    // Checkout
    $('#checkout-btn').addEventListener('click', () => {
      closeCart();
      renderCheckoutSummary();
      els.checkoutOverlay.style.display = 'flex';
    });
    $('#checkout-close').addEventListener('click', () => els.checkoutOverlay.style.display = 'none');

    // Place order
    els.checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const info = {
        name: $('#checkout-name').value,
        email: $('#checkout-email').value,
        phone: $('#checkout-phone').value,
        address: $('#checkout-address').value,
      };
      try {
        const data = await API.placeOrder(info);
        state.cart = { items: [], total: 0, itemCount: 0 };
        renderCartBadge();
        els.checkoutOverlay.style.display = 'none';
        els.checkoutForm.reset();
        renderConfirmation(data.order);
        toast('🎉', `Order #${data.order.id} placed!`);
      } catch (err) { toast('⚠️', err.message); }
    });

    // Orders
    $('#orders-btn').addEventListener('click', () => {
      renderOrders();
      els.ordersOverlay.style.display = 'flex';
    });
    $('#orders-close').addEventListener('click', () => els.ordersOverlay.style.display = 'none');

    // Hero CTA — scroll to products
    $('#hero-cta-btn').addEventListener('click', () => {
      $('#products-section').scrollIntoView({ behavior: 'smooth' });
    });

    // Logo — scroll to top
    $('#nav-logo').addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Close modals on overlay click
    els.checkoutOverlay.addEventListener('click', (e) => {
      if (e.target === els.checkoutOverlay) els.checkoutOverlay.style.display = 'none';
    });
    els.confirmOverlay.addEventListener('click', (e) => {
      if (e.target === els.confirmOverlay) els.confirmOverlay.style.display = 'none';
    });
    els.ordersOverlay.addEventListener('click', (e) => {
      if (e.target === els.ordersOverlay) els.ordersOverlay.style.display = 'none';
    });
  }

  // ─── Boot ──────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', init);
})();
