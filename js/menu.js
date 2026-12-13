/* ==========================================================================
   js/menu.js — Interactive Menu Filtering, Custom Taco Builder SVG Engine,
                Classic Table Sorter & Customer Reviews
   ========================================================================== */

(function (LTS) {
  "use strict";

  const { formatMoney, escapeHtml, showToast } = LTS.UI;

  const filterState = {
    category: "all",
    diet: "all",
    search: "",
    sort: "featured"
  };

  const selectedTiers = {};

  function getSpiceText(level) {
    if (level === 0) return "No Heat";
    return "🌶️".repeat(level) + (level === 1 ? " Mild" : level === 2 ? " Medium" : " Hot");
  }

  /* ------------------------------------------------------------------------
     Menu Filtering, Sorting & <template> Card Rendering
     ------------------------------------------------------------------------ */
  function getFilteredMenu() {
    const favorites = LTS.Store.getState().favorites;
    let items = LTS.DATA.MENU_ITEMS.filter((item) => {
      if (filterState.category !== "all" && item.category !== filterState.category) return false;
      if (filterState.diet === "veg" && !item.tags.includes("veg")) return false;
      if (filterState.diet === "gf" && !item.tags.includes("gf")) return false;
      if (filterState.diet === "spicy" && !item.tags.includes("spicy")) return false;
      if (filterState.diet === "favorites" && !favorites.includes(item.id)) return false;

      if (filterState.search) {
        const hay = `${item.name} ${item.description} ${item.ingredients.join(" ")}`.toLowerCase();
        if (!hay.includes(filterState.search.toLowerCase())) return false;
      }
      return true;
    });

    if (filterState.sort === "price-asc") {
      items = [...items].sort((a, b) => a.tiers[1] - b.tiers[1]);
    } else if (filterState.sort === "price-desc") {
      items = [...items].sort((a, b) => b.tiers[1] - a.tiers[1]);
    } else if (filterState.sort === "calories") {
      items = [...items].sort((a, b) => a.calories - b.calories);
    }

    return items;
  }

  function renderMenuGrid() {
    const grid = document.getElementById("menu-grid");
    const tpl = document.getElementById("menu-card-template");
    const countEl = document.getElementById("menu-result-count");
    if (!grid || !tpl) return;

    const items = getFilteredMenu();
    const favorites = LTS.Store.getState().favorites;

    if (countEl) {
      countEl.textContent = `Showing ${items.length} of ${LTS.DATA.MENU_ITEMS.length} menu items`;
    }

    grid.innerHTML = "";
    if (items.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <p style="font-size:1.8rem;margin-bottom:0.4rem;">🔍</p>
          <p><strong>No menu items match your filters</strong></p>
          <button type="button" class="btn btn--secondary btn--sm" id="reset-menu-filters">Reset Filters</button>
        </div>
      `;
      document.getElementById("reset-menu-filters").addEventListener("click", () => {
        filterState.category = "all";
        filterState.diet = "all";
        filterState.search = "";
        filterState.sort = "featured";
        syncFilterControls();
        renderMenuGrid();
      });
      return;
    }

    const fragment = document.createDocumentFragment();

    items.forEach((item) => {
      const node = tpl.content.cloneNode(true);
      const tier = selectedTiers[item.id] || 1;
      const isFav = favorites.includes(item.id);

      const img = node.querySelector("[data-img]");
      img.src = item.image;
      img.alt = item.name;

      const badges = node.querySelector("[data-badges]");
      if (item.tags.includes("popular")) {
        badges.innerHTML += `<span class="badge badge--brand">Chef Pick</span>`;
      }
      if (item.tags.includes("veg")) {
        badges.innerHTML += `<span class="badge badge--veg">Vegetarian</span>`;
      }
      if (item.tags.includes("gf")) {
        badges.innerHTML += `<span class="badge badge--gf">GF</span>`;
      }

      const favBtn = node.querySelector("[data-fav-btn]");
      favBtn.classList.toggle("is-fav", isFav);
      favBtn.setAttribute("aria-pressed", String(isFav));
      favBtn.innerHTML = isFav ? "♥" : "♡";
      favBtn.addEventListener("click", () => {
        const added = LTS.Store.toggleFavorite(item.id);
        showToast(added ? `Saved ${item.name} to favorites` : `Removed ${item.name} from favorites`);
        renderMenuGrid();
      });

      node.querySelector("[data-title]").textContent = item.name;
      const priceEl = node.querySelector("[data-price]");
      priceEl.textContent = formatMoney(item.tiers[tier]);
      node.querySelector("[data-desc]").textContent = item.description;
      node.querySelector("[data-meta]").textContent = `${item.calories * tier} kcal • ~${item.prepMinutes} min • ${getSpiceText(item.spice)}`;

      const tierBtns = node.querySelectorAll("[data-tier]");
      tierBtns.forEach((btn) => {
        const t = Number(btn.dataset.tier);
        btn.classList.toggle("is-active", t === tier);
        btn.addEventListener("click", () => {
          selectedTiers[item.id] = t;
          renderMenuGrid();
        });
      });

      node.querySelector("[data-add-btn]").addEventListener("click", () => {
        const qtyTier = selectedTiers[item.id] || 1;
        LTS.Store.addToCart({
          key: `${item.id}-tier-${qtyTier}`,
          id: item.id,
          name: `${item.name} (${qtyTier}pc)`,
          subtitle: item.category === "sides" ? "Side / Beverage" : `${qtyTier} taco pack`,
          unitPrice: item.tiers[qtyTier],
          quantity: 1,
          calories: item.calories * qtyTier
        });
        showToast(`Added ${item.name} (${qtyTier}pc) to your bag`, "success");
      });

      node.querySelector("[data-details-btn]").addEventListener("click", () => openItemModal(item));

      fragment.appendChild(node);
    });

    grid.appendChild(fragment);
  }

  function openItemModal(item) {
    const dialog = document.getElementById("item-dialog");
    const body = document.getElementById("item-dialog-body");
    const title = document.getElementById("item-dialog-title");
    if (!dialog || !body || !title) return;

    title.textContent = item.name;
    body.innerHTML = `
      <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:var(--radius-md);margin-bottom:1rem;">
      <p>${escapeHtml(item.description)}</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.6rem;margin-bottom:1rem;">
        <div class="panel" style="padding:0.65rem;text-align:center;">
          <div class="text-muted" style="font-size:0.74rem;">Calories (1pc)</div>
          <strong class="mono">${item.calories} kcal</strong>
        </div>
        <div class="panel" style="padding:0.65rem;text-align:center;">
          <div class="text-muted" style="font-size:0.74rem;">Prep Time</div>
          <strong class="mono">${item.prepMinutes} mins</strong>
        </div>
        <div class="panel" style="padding:0.65rem;text-align:center;">
          <div class="text-muted" style="font-size:0.74rem;">Heat Level</div>
          <strong>${getSpiceText(item.spice)}</strong>
        </div>
      </div>
      <h4 style="margin-bottom:0.4rem;">Ingredients</h4>
      <p class="text-muted" style="font-size:0.9rem;">${escapeHtml(item.ingredients.join(" • "))}</p>
      <h4 style="margin-bottom:0.4rem;">Allergens</h4>
      <p class="text-muted" style="font-size:0.9rem;margin-bottom:1rem;">${item.allergens.length ? escapeHtml(item.allergens.join(", ")) : "No major allergens"}</p>
      <div class="flex-between">
        <span class="mono" style="font-weight:700;">1pc ${formatMoney(item.tiers[1])} / 2pc ${formatMoney(item.tiers[2])} / 3pc ${formatMoney(item.tiers[3])}</span>
        <button type="button" class="btn btn--primary btn--sm" id="modal-quick-add">Add 2pc to Bag</button>
      </div>
    `;

    document.getElementById("modal-quick-add").addEventListener("click", () => {
      LTS.Store.addToCart({
        key: `${item.id}-tier-2`,
        id: item.id,
        name: `${item.name} (2pc)`,
        subtitle: "Chef Quick Add",
        unitPrice: item.tiers[2],
        quantity: 1,
        calories: item.calories * 2
      });
      dialog.close();
      showToast(`Added ${item.name} (2pc) to your bag`, "success");
    });

    if (typeof dialog.showModal === "function") dialog.showModal();
  }

  function syncFilterControls() {
    document.querySelectorAll("[data-cat-filter]").forEach((btn) => {
      const active = btn.dataset.catFilter === filterState.category;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll("[data-diet-filter]").forEach((btn) => {
      const active = btn.dataset.dietFilter === filterState.diet;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    const searchInput = document.getElementById("menu-search");
    if (searchInput) searchInput.value = filterState.search;
    const sortSelect = document.getElementById("menu-sort");
    if (sortSelect) sortSelect.value = filterState.sort;
  }

  function initMenuControls() {
    document.querySelectorAll("[data-cat-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterState.category = btn.dataset.catFilter;
        syncFilterControls();
        renderMenuGrid();
      });
    });

    document.querySelectorAll("[data-diet-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterState.diet = filterState.diet === btn.dataset.dietFilter ? "all" : btn.dataset.dietFilter;
        syncFilterControls();
        renderMenuGrid();
      });
    });

    const searchInput = document.getElementById("menu-search");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        filterState.search = searchInput.value.trim();
        renderMenuGrid();
      });
    }

    const sortSelect = document.getElementById("menu-sort");
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        filterState.sort = sortSelect.value;
        renderMenuGrid();
      });
    }

    renderMenuGrid();
  }

  /* ------------------------------------------------------------------------
     Custom Taco Builder + Real-Time SVG Stack Renderer
     ------------------------------------------------------------------------ */
  const builderState = {
    tortilla: "corn",
    protein: "carne-asada",
    salsa: "verde",
    toppings: ["cilantro", "cotija"],
    name: ""
  };

  function getBuilderSummary() {
    const cfg = LTS.DATA.BUILDER_CONFIG;
    const tortilla = cfg.tortillas.find((x) => x.id === builderState.tortilla) || cfg.tortillas[0];
    const protein = cfg.proteins.find((x) => x.id === builderState.protein) || cfg.proteins[0];
    const salsa = cfg.salsas.find((x) => x.id === builderState.salsa) || cfg.salsas[0];
    const toppings = cfg.toppings.filter((x) => builderState.toppings.includes(x.id));

    const price =
      tortilla.price +
      protein.price +
      salsa.price +
      toppings.reduce((sum, t) => sum + t.price, 0);
    const calories =
      tortilla.cal +
      protein.cal +
      salsa.cal +
      toppings.reduce((sum, t) => sum + t.cal, 0);

    return { tortilla, protein, salsa, toppings, price, calories };
  }

  function renderBuilderSvg(summary) {
    const stage = document.getElementById("builder-svg-stage");
    if (!stage) return;

    const toppingDots = summary.toppings
      .map((t, idx) => {
        const cx = 86 + idx * 24;
        const cy = 96 + (idx % 2) * 8;
        return `<circle cx="${cx}" cy="${cy}" r="7" fill="${t.color}" stroke="#1f1a17" stroke-opacity="0.2" stroke-width="1.5" />`;
      })
      .join("");

    stage.innerHTML = `
      <svg viewBox="0 0 280 180" width="260" height="165" role="img" aria-label="Live custom taco preview">
        <ellipse cx="140" cy="154" rx="98" ry="12" fill="rgba(0,0,0,0.12)" />
        <!-- Tortilla back -->
        <path d="M40 125 C40 42, 240 42, 240 125 Z" fill="${summary.tortilla.color}" stroke="#8c6239" stroke-width="3" />
        <!-- Protein layer -->
        <path d="M62 118 C80 72, 200 72, 218 118 Z" fill="${summary.protein.color}" />
        <!-- Salsa ribbon -->
        <path d="M72 108 Q105 90 140 105 T208 106" fill="none" stroke="${summary.salsa.color}" stroke-width="9" stroke-linecap="round" />
        <!-- Toppings -->
        ${toppingDots}
        <!-- Tortilla front fold -->
        <path d="M36 125 Q140 148 244 125 Q236 92 140 98 Q44 92 36 125 Z" fill="${summary.tortilla.color}" stroke="#8c6239" stroke-width="3" />
      </svg>
    `;
  }

  function renderBuilder() {
    const cfg = LTS.DATA.BUILDER_CONFIG;
    const summary = getBuilderSummary();

    const mountGroup = (containerId, options, selectedValue, isMulti, onSelect) => {
      const wrap = document.getElementById(containerId);
      if (!wrap) return;
      wrap.innerHTML = options
        .map((opt) => {
          const isSelected = isMulti ? selectedValue.includes(opt.id) : selectedValue === opt.id;
          return `
            <label class="option-card ${isSelected ? "is-selected" : ""}">
              <input type="${isMulti ? "checkbox" : "radio"}" name="${containerId}" value="${escapeHtml(opt.id)}" ${isSelected ? "checked" : ""}>
              <span class="option-card__name">${escapeHtml(opt.name)}</span>
              <span class="option-card__sub">${opt.price === 0 ? "Included" : "+" + formatMoney(opt.price)} • ${opt.cal} kcal</span>
            </label>
          `;
        })
        .join("");

      wrap.querySelectorAll("input").forEach((input) => {
        input.addEventListener("change", () => onSelect(input.value, input.checked));
      });
    };

    mountGroup("builder-tortillas", cfg.tortillas, builderState.tortilla, false, (val) => {
      builderState.tortilla = val;
      renderBuilder();
    });
    mountGroup("builder-proteins", cfg.proteins, builderState.protein, false, (val) => {
      builderState.protein = val;
      renderBuilder();
    });
    mountGroup("builder-salsas", cfg.salsas, builderState.salsa, false, (val) => {
      builderState.salsa = val;
      renderBuilder();
    });
    mountGroup("builder-toppings", cfg.toppings, builderState.toppings, true, (val, checked) => {
      if (checked) {
        if (!builderState.toppings.includes(val)) builderState.toppings.push(val);
      } else {
        builderState.toppings = builderState.toppings.filter((id) => id !== val);
      }
      renderBuilder();
    });

    renderBuilderSvg(summary);

    const summaryList = document.getElementById("builder-summary-list");
    if (summaryList) {
      summaryList.innerHTML = `
        <li><span>Shell / Tortilla</span><strong>${escapeHtml(summary.tortilla.name)}</strong></li>
        <li><span>Protein</span><strong>${escapeHtml(summary.protein.name)}</strong></li>
        <li><span>Salsa</span><strong>${escapeHtml(summary.salsa.name)}</strong></li>
        <li><span>Toppings (${summary.toppings.length})</span><strong>${summary.toppings.length ? escapeHtml(summary.toppings.map((t) => t.name).join(", ")) : "None"}</strong></li>
      `;
    }

    const totalEl = document.getElementById("builder-total-price");
    const calEl = document.getElementById("builder-total-cal");
    if (totalEl) totalEl.textContent = formatMoney(summary.price);
    if (calEl) calEl.textContent = `${summary.calories} kcal`;

    renderSavedCreations();
  }

  function renderSavedCreations() {
    const list = document.getElementById("saved-creations-list");
    if (!list) return;
    const saved = LTS.Store.getState().savedCustomTacos;
    if (saved.length === 0) {
      list.innerHTML = `<p class="text-muted" style="font-size:0.84rem;margin:0;">No saved custom tacos yet. Name & save your favorite build!</p>`;
      return;
    }

    list.innerHTML = saved
      .map(
        (item, idx) => `
        <div class="flex-between" style="padding:0.55rem 0.7rem;border-radius:var(--radius-sm);background:var(--bg-body);border:1px solid var(--border-subtle);margin-bottom:0.4rem;">
          <div>
            <strong style="font-size:0.86rem;">${escapeHtml(item.label)}</strong>
            <div class="text-muted" style="font-size:0.74rem;">${escapeHtml(item.description)}</div>
          </div>
          <button type="button" class="btn btn--secondary btn--sm" data-add-saved="${idx}">+${formatMoney(item.price)}</button>
        </div>
      `
      )
      .join("");

    list.querySelectorAll("[data-add-saved]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const savedItem = saved[Number(btn.dataset.addSaved)];
        if (!savedItem) return;
        LTS.Store.addToCart({
          key: `custom-${savedItem.signature}`,
          id: "custom-taco",
          name: savedItem.label,
          subtitle: savedItem.description,
          unitPrice: savedItem.price,
          quantity: 1,
          calories: savedItem.calories
        });
        showToast(`Added "${savedItem.label}" to your bag`, "success");
      });
    });
  }

  function initBuilderActions() {
    const addBtn = document.getElementById("builder-add-btn");
    const saveBtn = document.getElementById("builder-save-btn");
    const randomBtn = document.getElementById("builder-random-btn");
    const nameInput = document.getElementById("builder-custom-name");

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const summary = getBuilderSummary();
        const customName = (nameInput?.value || "").trim() || `Custom ${summary.protein.name} Taco`;
        const desc = `${summary.tortilla.name}, ${summary.salsa.name}${summary.toppings.length ? ", " + summary.toppings.map((t) => t.name).join(", ") : ""}`;
        const sig = `${summary.tortilla.id}-${summary.protein.id}-${summary.salsa.id}-${[...builderState.toppings].sort().join("_")}`;
        LTS.Store.addToCart({
          key: `custom-${sig}-${customName}`,
          id: "custom-taco",
          name: customName,
          subtitle: desc,
          unitPrice: summary.price,
          quantity: 1,
          calories: summary.calories
        });
        showToast(`Added "${customName}" to your bag`, "success");
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        const summary = getBuilderSummary();
        const customName = (nameInput?.value || "").trim() || `My ${summary.protein.name} Build`;
        const desc = `${summary.tortilla.name} • ${summary.salsa.name}`;
        const sig = `${summary.tortilla.id}-${summary.protein.id}-${summary.salsa.id}-${[...builderState.toppings].sort().join("_")}`;
        LTS.Store.saveCustomTaco({
          label: customName,
          description: desc,
          price: summary.price,
          calories: summary.calories,
          signature: sig
        });
        showToast(`Saved "${customName}" to My Creations`, "success");
        renderSavedCreations();
      });
    }

    if (randomBtn) {
      randomBtn.addEventListener("click", () => {
        const cfg = LTS.DATA.BUILDER_CONFIG;
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
        builderState.tortilla = pick(cfg.tortillas).id;
        builderState.protein = pick(cfg.proteins).id;
        builderState.salsa = pick(cfg.salsas).id;
        builderState.toppings = cfg.toppings.filter(() => Math.random() > 0.45).map((t) => t.id);
        renderBuilder();
        showToast("Chef randomized a fresh taco combo!");
      });
    }

    renderBuilder();
  }

  /* ------------------------------------------------------------------------
     Classic Menu Table (Interactive Sort + Quick Add)
     ------------------------------------------------------------------------ */
  function initClassicTable() {
    const tbody = document.getElementById("classic-table-body");
    const filterSelect = document.getElementById("classic-table-filter");
    if (!tbody) return;

    function renderRows() {
      const cat = filterSelect ? filterSelect.value : "all";
      const rows = LTS.DATA.MENU_ITEMS.filter((item) => cat === "all" || item.category === cat);
      tbody.innerHTML = rows
        .map(
          (item) => `
          <tr>
            <td><strong>${escapeHtml(item.name)}</strong></td>
            <td style="text-transform:capitalize;">${escapeHtml(item.category)}</td>
            <td class="mono">${formatMoney(item.tiers[1])}</td>
            <td class="mono">${formatMoney(item.tiers[2])}</td>
            <td class="mono">${formatMoney(item.tiers[3])}</td>
            <td class="mono">${item.calories} kcal</td>
            <td>
              <button type="button" class="btn btn--secondary btn--sm" data-table-add="${escapeHtml(item.id)}">
                + Add 1pc
              </button>
            </td>
          </tr>
        `
        )
        .join("");

      tbody.querySelectorAll("[data-table-add]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = LTS.DATA.MENU_ITEMS.find((m) => m.id === btn.dataset.tableAdd);
          if (!item) return;
          LTS.Store.addToCart({
            key: `${item.id}-tier-1`,
            id: item.id,
            name: `${item.name} (1pc)`,
            subtitle: "Quick table add",
            unitPrice: item.tiers[1],
            quantity: 1,
            calories: item.calories
          });
          showToast(`Added ${item.name} (1pc) to bag`, "success");
        });
      });
    }

    if (filterSelect) filterSelect.addEventListener("change", renderRows);
    renderRows();
  }

  /* ------------------------------------------------------------------------
     Customer Reviews & Interactive Submission
     ------------------------------------------------------------------------ */
  function renderReviews() {
    const grid = document.getElementById("reviews-grid");
    if (!grid) return;
    const allReviews = [...LTS.Store.getState().reviews, ...LTS.DATA.DEFAULT_REVIEWS];
    grid.innerHTML = allReviews
      .slice(0, 6)
      .map(
        (rev) => `
        <article class="panel" style="display:flex;flex-direction:column;gap:0.6rem;">
          <div class="flex-between">
            <strong>${escapeHtml(rev.author)}</strong>
            <span aria-label="${rev.rating} out of 5 stars" style="color:var(--color-accent);font-weight:800;">
              ${"★".repeat(rev.rating)}${"☆".repeat(5 - rev.rating)}
            </span>
          </div>
          <span class="badge" style="align-self:flex-start;">Ordered: ${escapeHtml(rev.favoriteItem)}</span>
          <p style="margin:0;color:var(--text-secondary);font-size:0.92rem;">“${escapeHtml(rev.comment)}”</p>
          <span class="text-muted" style="font-size:0.76rem;margin-top:auto;">${escapeHtml(rev.date)}</span>
        </article>
      `
      )
      .join("");
  }

  function initReviewForm() {
    const form = document.getElementById("review-form");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const author = document.getElementById("rev-author").value.trim();
      const rating = document.getElementById("rev-rating").value;
      const favoriteItem = document.getElementById("rev-item").value;
      const comment = document.getElementById("rev-comment").value.trim();

      if (author.length < 2 || comment.length < 8) {
        showToast("Please include your name and at least 8 characters in your review.", "error");
        return;
      }

      LTS.Store.addReview({ author, rating, favoriteItem, comment });
      form.reset();
      renderReviews();
      showToast("Thank you! Your review has been published.", "success");
    });
    renderReviews();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMenuControls();
    initBuilderActions();
    initClassicTable();
    initReviewForm();
  });
})(window.LTS = window.LTS || {});
