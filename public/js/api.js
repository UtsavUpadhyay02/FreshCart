/**
 * FreshCart — API Client Layer
 * Agent 3 & 4: Frontend API abstraction
 *
 * All fetch calls go through this module so the UI layer
 * never touches raw HTTP directly.
 */

const API = (() => {
  const BASE = '/api';

  async function request(endpoint, options = {}) {
    const res = await fetch(`${BASE}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  return {
    // ── Products ──────────────────────────
    getProducts(category = 'all', search = '') {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.set('category', category);
      if (search) params.set('search', search);
      const qs = params.toString();
      return request(`/products${qs ? '?' + qs : ''}`);
    },

    getProduct(id) {
      return request(`/products/${id}`);
    },

    getCategories() {
      return request('/categories');
    },

    // ── Cart ──────────────────────────────
    getCart() {
      return request('/cart');
    },

    addToCart(productId, quantity = 1) {
      return request('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity }),
      });
    },

    updateCartItem(productId, quantity) {
      return request(`/cart/${productId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
      });
    },

    removeFromCart(productId) {
      return request(`/cart/${productId}`, {
        method: 'DELETE',
      });
    },

    clearCart() {
      return request('/cart', { method: 'DELETE' });
    },

    // ── Orders ────────────────────────────
    placeOrder(customerInfo) {
      return request('/orders', {
        method: 'POST',
        body: JSON.stringify({ customerInfo }),
      });
    },

    getOrders() {
      return request('/orders');
    },

    getOrder(id) {
      return request(`/orders/${id}`);
    },
  };
})();
