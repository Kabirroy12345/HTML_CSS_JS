/* ==========================================================================
   js/ui.js — Shared UI Controller (Theme, Live Hours, Cart Drawer, Modals, Toasts)
   ========================================================================== */

(function (LTS) {
  "use strict";

  function formatMoney(amount) {
    return "$" + Number(amount || 0).toFixed(2);
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text ?? "");
    return div.innerHTML;
  }

  /* ------------------------------------------------------------------------
     Toast Notification System
     ------------------------------------------------------------------------ */
  function showToast(message, variant = "default") {
    const stack = document.getElementById("toast-stack");
    if (!stack) return;
    const toast = document.createElement("div");
    toast.className = `toast ${variant === "success" ? "toast--success" : variant === "error" ? "toast--error" : ""}`;
    toast.setAttribute("role", "status");
    toast.innerHTML = `
      <span>${escapeHtml(message)}</span>
      <button type="button" class="btn btn--sm" aria-label="Dismiss notification" style="background:transparent;color:inherit;padding:0.2rem 0.45rem;">✕</button>
    `;
    toast.querySelector("button").addEventListener("click", () => toast.remove());
    stack.appendChild(toast);
    window.setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, 3800);
  }

  /* ------------------------------------------------------------------------
     Theme Synchronization
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      const isDark = theme === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      btn.innerHTML = isDark ? "☀️" : "🌙";
      btn.title = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
    }
  }

  /* ------------------------------------------------------------------------
     Real-Time Store Status Engine
     ------------------------------------------------------------------------ */
  function evaluateStoreStatus(referenceDate = new Date()) {
    const dayIdx = referenceDate.getDay();
    const hourFloat = referenceDate.getHours() + referenceDate.getMinutes() / 60;
    const todayRule = LTS.DATA.STORE_SCHEDULE.find((s) => s.dayIndex === dayIdx);
    const isOpen = hourFloat >= todayRule.open && hourFloat < todayRule.close;

    let detailText = "";
    if (isOpen) {
      const remainingMinutes = Math.max(1, Math.round((todayRule.close - hourFloat) * 60));
      const hrs = Math.floor(remainingMinutes / 60);
      const mins = remainingMinutes % 60;
      detailText = hrs > 0 ? `Closes in ${hrs}h ${mins}m` : `Closes in ${mins}m`;
    } else if (hourFloat < todayRule.open) {
      detailText = `Opens today at ${todayRule.open}:00 AM`;
    } else {
      const nextRule = LTS.DATA.STORE_SCHEDULE[(dayIdx + 1) % 7];
      detailText = `Opens ${nextRule.day} at 11:00 AM`;
    }

    return { isOpen, todayRule, detailText };
  }

  function renderHeaderStoreStatus() {
    const pill = document.getElementById("header-status-pill");
    if (!pill) return;
    const { isOpen, detailText } = evaluateStoreStatus();
    pill.classList.toggle("is-closed", !isOpen);
    const textEl = pill.querySelector(".status-pill__text");
    if (textEl) {
      textEl.textContent = isOpen ? `Open • ${detailText}` : `Closed • ${detailText}`;
    }
  }

  /* ------------------------------------------------------------------------
     Cart Drawer & Checkout Flow
     ------------------------------------------------------------------------ */
  function openCartDrawer() {
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const closeBtn = document.getElementById("close-cart-btn");
    if (closeBtn) closeBtn.focus();
  }

  function closeCartDrawer() {
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function renderCart(state) {
    const totals = LTS.Store.getCartTotals();
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = String(totals.itemCount);
    });

    const itemsWrap = document.getElementById("cart-items");
    const summaryWrap = document.getElementById("cart-summary");
    const checkoutBtn = document.getElementById("open-checkout-btn");
    if (!itemsWrap || !summaryWrap) return;

    if (state.cart.length === 0) {
      itemsWrap.innerHTML = `
        <div class="empty-state">
          <p style="font-size:2rem;margin-bottom:0.5rem;">🌮</p>
          <p><strong>Your taco bag is empty</strong></p>
          <p class="text-muted" style="font-size:0.88rem;margin-bottom:0;">
            Add signature tacos from the menu or build your own creation.
          </p>
        </div>
      `;
      if (checkoutBtn) checkoutBtn.disabled = true;
    } else {
      itemsWrap.innerHTML = state.cart
        .map(
          (item) => `
          <article class="cart-item" data-cart-key="${escapeHtml(item.key)}">
            <div>
              <strong>${escapeHtml(item.name)}</strong>
              ${item.subtitle ? `<div class="text-muted" style="font-size:0.78rem;">${escapeHtml(item.subtitle)}</div>` : ""}
              <div class="mono" style="font-size:0.82rem;margin-top:0.25rem;color:var(--color-brand);">
                ${formatMoney(item.unitPrice)} each
              </div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.4rem;">
              <div class="qty-stepper" aria-label="Quantity controls for ${escapeHtml(item.name)}">
                <button type="button" data-qty-delta="-1" aria-label="Decrease quantity">−</button>
                <span>${item.quantity}</span>
                <button type="button" data-qty-delta="1" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="btn btn--sm" data-remove-key style="padding:0.15rem 0.4rem;color:var(--text-muted);background:transparent;">
                Remove
              </button>
            </div>
          </article>
        `
        )
        .join("");

      itemsWrap.querySelectorAll("[data-qty-delta]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.closest("[data-cart-key]").dataset.cartKey;
          LTS.Store.updateCartQuantity(key, Number(btn.dataset.qtyDelta));
        });
      });

      itemsWrap.querySelectorAll("[data-remove-key]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.closest("[data-cart-key]").dataset.cartKey;
          LTS.Store.removeFromCart(key);
        });
      });

      if (checkoutBtn) checkoutBtn.disabled = false;
    }

    summaryWrap.innerHTML = `
      <div class="flex-between" style="font-size:0.88rem;margin-bottom:0.25rem;">
        <span>Subtotal</span>
        <span class="mono">${formatMoney(totals.subtotal)}</span>
      </div>
      ${
        totals.discount > 0
          ? `<div class="flex-between" style="font-size:0.88rem;margin-bottom:0.25rem;color:var(--color-success);">
              <span>Promo (${escapeHtml(totals.activePromo.code)})</span>
              <span class="mono">−${formatMoney(totals.discount)}</span>
            </div>`
          : ""
      }
      <div class="flex-between" style="font-size:0.88rem;margin-bottom:0.25rem;">
        <span>Tax (8.25%)</span>
        <span class="mono">${formatMoney(totals.tax)}</span>
      </div>
      <div class="flex-between" style="font-size:0.88rem;margin-bottom:0.5rem;">
        <span>Kitchen Tip (${state.tipPercent}%)</span>
        <span class="mono">${formatMoney(totals.tip)}</span>
      </div>
      <div class="flex-between" style="font-size:1.05rem;font-weight:800;padding-top:0.5rem;border-top:1px solid var(--border-subtle);">
        <span>Total</span>
        <span class="mono" style="color:var(--color-brand);">${formatMoney(totals.total)}</span>
      </div>
    `;

    const tipSelect = document.getElementById("tip-select");
    if (tipSelect) tipSelect.value = String(state.tipPercent);
  }

  /* ------------------------------------------------------------------------
     Order History Modal
     ------------------------------------------------------------------------ */
  function renderOrderHistoryDialog() {
    const dialog = document.getElementById("history-dialog");
    const list = document.getElementById("history-list");
    if (!dialog || !list) return;
    const orders = LTS.Store.getState().orderHistory;

    if (orders.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <p>No orders placed yet in this browser session.</p>
          <p class="text-muted" style="font-size:0.86rem;margin-bottom:0;">Place a simulated pickup order from your bag to see receipts & one-click reorder here.</p>
        </div>
      `;
    } else {
      list.innerHTML = orders
        .map((order) => {
          const date = new Date(order.createdAt).toLocaleString();
          const lines = order.items
            .map((i) => `<li>${i.quantity}× ${escapeHtml(i.name)} <span class="mono">${formatMoney(i.unitPrice * i.quantity)}</span></li>`)
            .join("");
          return `
            <article class="panel" style="padding:1rem;margin-bottom:0.85rem;">
              <div class="flex-between" style="margin-bottom:0.4rem;">
                <strong class="mono">${escapeHtml(order.orderId)}</strong>
                <span class="badge badge--brand">${formatMoney(order.totals.total)}</span>
              </div>
              <div class="text-muted" style="font-size:0.78rem;margin-bottom:0.6rem;">
                ${escapeHtml(order.pickupName)} • ${escapeHtml(order.pickupTime)} • ${escapeHtml(date)}
              </div>
              <ul class="summary-list" style="margin-bottom:0.75rem;">${lines}</ul>
              <button type="button" class="btn btn--secondary btn--sm" data-reorder-id="${escapeHtml(order.orderId)}">
                ↻ Reorder Items
              </button>
            </article>
          `;
        })
        .join("");

      list.querySelectorAll("[data-reorder-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const order = orders.find((o) => o.orderId === btn.dataset.reorderId);
          if (!order) return;
          order.items.forEach((item) => LTS.Store.addToCart(item));
          dialog.close();
          openCartDrawer();
          showToast(`Added ${order.items.length} item(s) from ${order.orderId} to your bag.`, "success");
        });
      });
    }

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Observer & Shared Event Bindings
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));
  }

  function initSharedUI() {
    const currentState = LTS.Store.getState();
    applyTheme(currentState.theme);
    renderCart(currentState);
    renderHeaderStoreStatus();
    window.setInterval(renderHeaderStoreStatus, 30000);

    LTS.Store.subscribe((nextState) => {
      applyTheme(nextState.theme);
      renderCart(nextState);
    });

    // Theme toggle
    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        LTS.Store.toggleTheme();
        const theme = LTS.Store.getState().theme;
        showToast(`Switched to ${theme} mode`);
      });
    }

    // Mobile Nav Toggle
    const navToggle = document.getElementById("nav-toggle");
    const primaryNav = document.getElementById("primary-nav");
    if (navToggle && primaryNav) {
      navToggle.addEventListener("click", () => {
        const isOpen = primaryNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    // Cart Drawer Triggers
    document.querySelectorAll("[data-open-cart]").forEach((btn) => {
      btn.addEventListener("click", openCartDrawer);
    });
    const closeCartBtn = document.getElementById("close-cart-btn");
    const backdrop = document.getElementById("drawer-backdrop");
    if (closeCartBtn) closeCartBtn.addEventListener("click", closeCartDrawer);
    if (backdrop) backdrop.addEventListener("click", closeCartDrawer);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeCartDrawer();
      }
    });

    // Promo code form
    const promoForm = document.getElementById("promo-form");
    const promoInput = document.getElementById("promo-input");
    if (promoForm && promoInput) {
      promoForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const res = LTS.Store.setPromoCode(promoInput.value);
        showToast(res.message, res.ok ? "success" : "error");
      });
    }

    // Tip selector
    const tipSelect = document.getElementById("tip-select");
    if (tipSelect) {
      tipSelect.addEventListener("change", () => {
        LTS.Store.setTipPercent(tipSelect.value);
      });
    }

    // Clear cart
    const clearCartBtn = document.getElementById("clear-cart-btn");
    if (clearCartBtn) {
      clearCartBtn.addEventListener("click", () => {
        LTS.Store.clearCart();
        showToast("Cleared taco bag");
      });
    }

    // Checkout Dialog
    const openCheckoutBtn = document.getElementById("open-checkout-btn");
    const checkoutDialog = document.getElementById("checkout-dialog");
    const checkoutForm = document.getElementById("checkout-form");
    const checkoutResult = document.getElementById("checkout-result");
    if (openCheckoutBtn && checkoutDialog) {
      openCheckoutBtn.addEventListener("click", () => {
        closeCartDrawer();
        if (checkoutForm) checkoutForm.hidden = false;
        if (checkoutResult) checkoutResult.hidden = true;
        if (typeof checkoutDialog.showModal === "function") checkoutDialog.showModal();
      });
    }

    if (checkoutForm && checkoutResult) {
      checkoutForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const nameInput = document.getElementById("checkout-name");
        const timeInput = document.getElementById("checkout-time");
        const noteInput = document.getElementById("checkout-note");
        const customerName = nameInput.value.trim();
        if (customerName.length < 2) {
          showToast("Please enter a pickup name (at least 2 characters).", "error");
          return;
        }
        const order = LTS.Store.placeOrder({
          name: customerName,
          pickupTime: timeInput.value,
          note: noteInput.value.trim()
        });
        checkoutForm.hidden = true;
        checkoutResult.hidden = false;
        checkoutResult.innerHTML = `
          <div style="text-align:center;">
            <p style="font-size:2.4rem;margin-bottom:0.4rem;">🎉</p>
            <h3>Order Confirmed!</h3>
            <p class="mono" style="font-size:1.1rem;color:var(--color-brand);font-weight:800;">${escapeHtml(order.orderId)}</p>
            <p class="text-muted">Pickup for <strong>${escapeHtml(order.pickupName)}</strong> • ${escapeHtml(order.pickupTime)}</p>
            <p style="font-weight:700;">Total Charged (Simulated): <span class="mono">${formatMoney(order.totals.total)}</span></p>
            <button type="button" class="btn btn--primary" id="close-receipt-btn">Done</button>
          </div>
        `;
        document.getElementById("close-receipt-btn").addEventListener("click", () => checkoutDialog.close());
        checkoutForm.reset();
        showToast(`Order ${order.orderId} sent to the kitchen!`, "success");
      });
    }

    // Order History Modal triggers
    document.querySelectorAll("[data-open-history]").forEach((btn) => {
      btn.addEventListener("click", renderOrderHistoryDialog);
    });

    // Dialog close buttons
    document.querySelectorAll("dialog [data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dialog = btn.closest("dialog");
        if (dialog) dialog.close();
      });
    });

    // Dynamic footer year
    const yearEl = document.getElementById("footer-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initScrollReveal();
  }

  LTS.UI = {
    formatMoney,
    escapeHtml,
    showToast,
    evaluateStoreStatus,
    openCartDrawer,
    closeCartDrawer,
    initSharedUI
  };

  document.addEventListener("DOMContentLoaded", initSharedUI);
})(window.LTS = window.LTS || {});
