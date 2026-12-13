/* ==========================================================================
   js/store.js — Reactive State Management, Cart Math & localStorage Engine
   ========================================================================== */

(function (LTS) {
  "use strict";

  const STORAGE_KEY = "lts_app_state_v2";

  const defaultState = {
    theme: "light",
    cart: [],
    promoCode: "",
    tipPercent: 10,
    favorites: [],
    orderHistory: [],
    savedCustomTacos: [],
    reviews: [],
    contactSubmissions: []
  };

  function loadPersistedState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return {
        ...defaultState,
        ...parsed,
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        orderHistory: Array.isArray(parsed.orderHistory) ? parsed.orderHistory : [],
        savedCustomTacos: Array.isArray(parsed.savedCustomTacos) ? parsed.savedCustomTacos : [],
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
        contactSubmissions: Array.isArray(parsed.contactSubmissions) ? parsed.contactSubmissions : []
      };
    } catch (_err) {
      return { ...defaultState };
    }
  }

  let state = loadPersistedState();
  const listeners = new Set();

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota errors in private browsing modes
    }
  }

  function notify() {
    persist();
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (err) {
        console.error("State subscriber error:", err);
      }
    });
  }

  function getState() {
    return state;
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function setTheme(theme) {
    state = { ...state, theme: theme === "dark" ? "dark" : "light" };
    notify();
  }

  function toggleTheme() {
    setTheme(state.theme === "dark" ? "light" : "dark");
  }

  function addToCart(entry) {
    const existingIndex = state.cart.findIndex((item) => item.key === entry.key);
    const nextCart = [...state.cart];
    if (existingIndex >= 0) {
      nextCart[existingIndex] = {
        ...nextCart[existingIndex],
        quantity: nextCart[existingIndex].quantity + (entry.quantity || 1)
      };
    } else {
      nextCart.push({
        key: entry.key,
        id: entry.id,
        name: entry.name,
        subtitle: entry.subtitle || "",
        unitPrice: Number(entry.unitPrice),
        quantity: entry.quantity || 1,
        calories: entry.calories || 0
      });
    }
    state = { ...state, cart: nextCart };
    notify();
  }

  function updateCartQuantity(key, delta) {
    const nextCart = state.cart
      .map((item) =>
        item.key === key ? { ...item, quantity: item.quantity + delta } : item
      )
      .filter((item) => item.quantity > 0);
    state = { ...state, cart: nextCart };
    notify();
  }

  function removeFromCart(key) {
    state = { ...state, cart: state.cart.filter((item) => item.key !== key) };
    notify();
  }

  function clearCart() {
    state = { ...state, cart: [], promoCode: "" };
    notify();
  }

  function setPromoCode(code) {
    const normalized = String(code || "").trim().toUpperCase();
    const promo = LTS.DATA.PROMO_CODES[normalized];
    if (!normalized) {
      state = { ...state, promoCode: "" };
      notify();
      return { ok: true, message: "Promo code cleared." };
    }
    if (!promo) {
      return { ok: false, message: `Unknown promo code "${normalized}". Try TACO10, LTS20, or FREESALSA.` };
    }
    const { subtotal } = getCartTotals();
    if (subtotal < promo.minSubtotal) {
      return {
        ok: false,
        message: `${promo.code} requires at least $${promo.minSubtotal.toFixed(2)} subtotal.`
      };
    }
    state = { ...state, promoCode: promo.code };
    notify();
    return { ok: true, message: `Applied ${promo.code}: ${promo.label}` };
  }

  function setTipPercent(pct) {
    state = { ...state, tipPercent: Number(pct) || 0 };
    notify();
  }

  function getCartTotals() {
    const itemCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const promo = LTS.DATA.PROMO_CODES[state.promoCode];
    let discount = 0;
    if (promo && subtotal >= promo.minSubtotal) {
      discount =
        promo.type === "percent"
          ? subtotal * (promo.value / 100)
          : Math.min(subtotal, promo.value);
    }
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const tax = discountedSubtotal * 0.0825;
    const tip = discountedSubtotal * ((state.tipPercent || 0) / 100);
    const total = discountedSubtotal + tax + tip;
    return {
      itemCount,
      subtotal,
      discount,
      tax,
      tip,
      total,
      activePromo: promo && subtotal >= promo.minSubtotal ? promo : null
    };
  }

  function toggleFavorite(itemId) {
    const exists = state.favorites.includes(itemId);
    const favorites = exists
      ? state.favorites.filter((id) => id !== itemId)
      : [...state.favorites, itemId];
    state = { ...state, favorites };
    notify();
    return !exists;
  }

  function saveCustomTaco(tacoConfig) {
    const savedCustomTacos = [tacoConfig, ...state.savedCustomTacos].slice(0, 8);
    state = { ...state, savedCustomTacos };
    notify();
  }

  function placeOrder(customerInfo) {
    const totals = getCartTotals();
    const order = {
      orderId: "LTS-" + Math.floor(100000 + Math.random() * 900000),
      createdAt: new Date().toISOString(),
      pickupName: customerInfo.name,
      pickupNote: customerInfo.note || "",
      pickupTime: customerInfo.pickupTime || "ASAP (15–20 mins)",
      items: state.cart.map((item) => ({ ...item })),
      totals
    };
    state = {
      ...state,
      cart: [],
      promoCode: "",
      orderHistory: [order, ...state.orderHistory].slice(0, 12)
    };
    notify();
    return order;
  }

  function addReview(review) {
    const newReview = {
      id: "rev-" + Date.now(),
      author: review.author,
      rating: Number(review.rating),
      favoriteItem: review.favoriteItem,
      date: "Just now",
      comment: review.comment
    };
    state = { ...state, reviews: [newReview, ...state.reviews].slice(0, 15) };
    notify();
    return newReview;
  }

  function addContactSubmission(entry) {
    const record = {
      ...entry,
      id: "msg-" + Date.now(),
      submittedAt: new Date().toISOString()
    };
    state = {
      ...state,
      contactSubmissions: [record, ...state.contactSubmissions].slice(0, 15)
    };
    notify();
    return record;
  }

  function removeContactSubmission(id) {
    state = {
      ...state,
      contactSubmissions: state.contactSubmissions.filter((item) => item.id !== id)
    };
    notify();
  }

  LTS.Store = {
    getState,
    subscribe,
    setTheme,
    toggleTheme,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    setPromoCode,
    setTipPercent,
    getCartTotals,
    toggleFavorite,
    saveCustomTaco,
    placeOrder,
    addReview,
    addContactSubmission,
    removeContactSubmission
  };
})(window.LTS = window.LTS || {});
