/**
 * STEPUP SHOES - Services Page Catalog, 3-Column Directory & Filtering
 */

(() => {
  let activeGroup = "all";
  let activeCategory = "all";
  let activePriceRange = "all";
  let activeSize = "all";
  let activeSort = "featured";
  let searchQuery = "";

  function renderCategoryDirectory() {
    const dirContainer = document.getElementById("services-directory-grid");
    if (!dirContainer) return;

    dirContainer.innerHTML = STEPUP_CONFIG.serviceColumns
      .map((col) => {
        const itemsHtml = col.items
          .map(
            (item) => `
            <button
              type="button"
              class="category-mini-item js-dir-category"
              data-category-slug="${StepUpApp.escapeHtml(item.id)}"
            >
              <img
                src="${StepUpApp.escapeHtml(StepUpApp.resolvePath(`assets/images/${item.image}`))}"
                alt="${StepUpApp.escapeHtml(item.title)}"
              />
              <div style="text-align: left;">
                <strong>${StepUpApp.escapeHtml(item.title)}</strong>
                <span>${StepUpApp.escapeHtml(item.shortDesc)}</span>
              </div>
            </button>
          `
          )
          .join("");

        return `
          <div class="category-group-box">
            <h3>${StepUpApp.escapeHtml(col.columnTitle)}</h3>
            <p>${StepUpApp.escapeHtml(col.columnSubtitle)}</p>
            <div class="category-mini-list">${itemsHtml}</div>
          </div>
        `;
      })
      .join("");
  }

  function renderCategorySubpills() {
    const pillsWrap = document.getElementById("category-subpills");
    if (!pillsWrap) return;

    const allCats = STEPUP_CONFIG.serviceColumns.flatMap((col) =>
      col.items.map((item) => ({ ...item, group: col.columnTitle }))
    );

    const visibleCats =
      activeGroup === "all"
        ? allCats
        : allCats.filter((c) => c.group === activeGroup);

    const pills = [
      `<button type="button" class="subpill ${activeCategory === "all" ? "active" : ""}" data-cat="all">All Categories</button>`,
      ...visibleCats.map(
        (cat) => `
          <button
            type="button"
            class="subpill ${activeCategory === cat.id ? "active" : ""}"
            data-cat="${StepUpApp.escapeHtml(cat.id)}"
          >
            ${StepUpApp.escapeHtml(cat.title)}
          </button>
        `
      ),
    ];

    pillsWrap.innerHTML = pills.join("");
  }

  function syncFilterOptionButtons() {
    document.querySelectorAll("#filter-price-list .filter-col-option").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.price === activePriceRange);
    });
    document.querySelectorAll("#filter-size-list .filter-size-chip").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.size === activeSize);
    });
    document.querySelectorAll("#filter-sort-list .filter-col-option").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sort === activeSort);
    });
  }

  function resetAllFilters() {
    activeGroup = "all";
    activeCategory = "all";
    activePriceRange = "all";
    activeSize = "all";
    activeSort = "featured";
    searchQuery = "";

    const searchInput = document.getElementById("services-search-input");
    if (searchInput) searchInput.value = "";

    syncGroupTabs();
    syncFilterOptionButtons();
    renderCategorySubpills();
    renderProductsGrid();
  }

  function hasActiveFilters() {
    return (
      activeGroup !== "all" ||
      activeCategory !== "all" ||
      activePriceRange !== "all" ||
      activeSize !== "all" ||
      activeSort !== "featured" ||
      searchQuery.trim() !== ""
    );
  }

  function matchesPriceFilter(priceValue) {
    const price = Number(priceValue) || 0;
    if (activePriceRange === "under-2500") return price < 2500;
    if (activePriceRange === "2500-3500") return price >= 2500 && price <= 3500;
    if (activePriceRange === "above-3500") return price > 3500;
    return true;
  }

  function getPanelFilterCount() {
    let count = 0;
    if (activePriceRange !== "all") count += 1;
    if (activeSize !== "all") count += 1;
    if (activeSort !== "featured") count += 1;
    return count;
  }

  function renderProductsGrid() {
    const grid = document.getElementById("services-products-grid");
    const countLabel = document.getElementById("services-results-count");
    const clearBtn = document.getElementById("clear-filters-btn");
    const filterBadge = document.getElementById("filter-active-badge");
    if (!grid) return;

    if (clearBtn) {
      clearBtn.hidden = !hasActiveFilters();
    }

    if (filterBadge) {
      const panelCount = getPanelFilterCount();
      filterBadge.textContent = String(panelCount);
      filterBadge.hidden = panelCount === 0;
    }

    const products = StepUpApp.getProducts();
    const filtered = products.filter((product) => {
      const matchesGroup =
        activeGroup === "all" || product.columnGroup === activeGroup;
      const matchesCat =
        activeCategory === "all" || product.categorySlug === activeCategory;
      const matchesPrice = matchesPriceFilter(product.price);
      const productSizes = Array.isArray(product.sizes) ? product.sizes : [];
      const matchesSize =
        activeSize === "all" || productSizes.includes(activeSize);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.shortDesc.toLowerCase().includes(q);

      return matchesGroup && matchesCat && matchesPrice && matchesSize && matchesSearch;
    });

    if (activeSort === "price-asc") {
      filtered.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (activeSort === "price-desc") {
      filtered.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (activeSort === "name-asc") {
      filtered.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    } else {
      filtered.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }

    const applyBtn = document.getElementById("apply-filters-btn");
    if (applyBtn) {
      applyBtn.textContent = `Show ${filtered.length} Footwear Style${filtered.length === 1 ? "" : "s"}`;
    }

    if (countLabel) {
      countLabel.textContent = `Showing ${filtered.length} of ${products.length} footwear styles`;
    }

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <i class="fa-solid fa-shoe-prints"></i>
          <h3>No matching shoes found</h3>
          <p style="color: var(--text-secondary); margin: 8px 0 18px;">
            Try clearing your filters or selecting another price, size, or category.
          </p>
          <button type="button" class="btn btn-primary btn-sm" id="reset-filters-btn">
            Show All Footwear
          </button>
        </div>
      `;
      const resetBtn = document.getElementById("reset-filters-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", resetAllFilters);
      }
      return;
    }

    grid.innerHTML = filtered.map(StepUpApp.createProductCardHtml).join("");
  }

  function syncGroupTabs() {
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.group === activeGroup);
    });
  }

  function applyCategoryFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get("category");
    const searchParam = params.get("search");

    if (searchParam) {
      searchQuery = searchParam;
      const searchInput = document.getElementById("services-search-input");
      if (searchInput) searchInput.value = searchParam;
    }

    if (!catParam) return;

    const matchedColumn = STEPUP_CONFIG.serviceColumns.find((col) =>
      col.items.some((item) => item.id === catParam)
    );

    if (matchedColumn) {
      activeGroup = matchedColumn.columnTitle;
      activeCategory = catParam;
    }
  }

  function initServicesPage() {
    if (!document.getElementById("services-products-grid")) return;

    applyCategoryFromUrl();
    renderCategoryDirectory();
    syncGroupTabs();
    renderCategorySubpills();
    renderProductsGrid();

    // Group filter tabs
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        activeGroup = tab.dataset.group || "all";
        activeCategory = "all";
        syncGroupTabs();
        renderCategorySubpills();
        renderProductsGrid();
      });
    });

    // Subpill category click
    const pillsWrap = document.getElementById("category-subpills");
    if (pillsWrap) {
      pillsWrap.addEventListener("click", (event) => {
        const pill = event.target.closest(".subpill");
        if (!pill) return;
        activeCategory = pill.dataset.cat || "all";
        renderCategorySubpills();
        renderProductsGrid();
      });
    }

    // Directory mini-card click
    const dirContainer = document.getElementById("services-directory-grid");
    if (dirContainer) {
      dirContainer.addEventListener("click", (event) => {
        const btn = event.target.closest(".js-dir-category");
        if (!btn) return;
        const slug = btn.dataset.categorySlug;
        const col = STEPUP_CONFIG.serviceColumns.find((c) =>
          c.items.some((i) => i.id === slug)
        );
        activeGroup = col ? col.columnTitle : "all";
        activeCategory = slug || "all";
        syncGroupTabs();
        renderCategorySubpills();
        renderProductsGrid();
        document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
      });
    }

    // Search filter
    const searchInput = document.getElementById("services-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (event) => {
        searchQuery = event.target.value || "";
        renderProductsGrid();
      });
    }

    // Price, Size, Sort & Reset filters inside left column
    const priceList = document.getElementById("filter-price-list");
    if (priceList) {
      priceList.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-price]");
        if (!btn) return;
        activePriceRange = btn.dataset.price || "all";
        syncFilterOptionButtons();
        renderProductsGrid();
      });
    }

    const sizeList = document.getElementById("filter-size-list");
    if (sizeList) {
      sizeList.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-size]");
        if (!btn) return;
        activeSize = btn.dataset.size || "all";
        syncFilterOptionButtons();
        renderProductsGrid();
      });
    }

    const sortList = document.getElementById("filter-sort-list");
    if (sortList) {
      sortList.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-sort]");
        if (!btn) return;
        activeSort = btn.dataset.sort || "featured";
        syncFilterOptionButtons();
        renderProductsGrid();
      });
    }

    const clearFiltersBtn = document.getElementById("clear-filters-btn");
    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener("click", resetAllFilters);
    }

    const toggleFiltersBtn = document.getElementById("toggle-filters-btn");
    const filterPanel = document.getElementById("products-filter-panel");
    const filterBackdrop = document.getElementById("filter-drawer-backdrop");
    const closeSidebarBtn = document.getElementById("close-filter-sidebar-btn");
    const applyFiltersBtn = document.getElementById("apply-filters-btn");

    function setFilterPanelOpen(open) {
      if (!filterPanel || !toggleFiltersBtn) return;
      filterPanel.hidden = !open;
      if (filterBackdrop) {
        filterBackdrop.hidden = !open;
      }
      toggleFiltersBtn.classList.toggle("active", open);
      toggleFiltersBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    }

    if (toggleFiltersBtn && filterPanel) {
      toggleFiltersBtn.addEventListener("click", () => {
        setFilterPanelOpen(filterPanel.hidden);
      });
    }

    if (closeSidebarBtn) {
      closeSidebarBtn.addEventListener("click", () => setFilterPanelOpen(false));
    }

    if (applyFiltersBtn) {
      applyFiltersBtn.addEventListener("click", () => setFilterPanelOpen(false));
    }

    if (filterBackdrop) {
      filterBackdrop.addEventListener("click", () => setFilterPanelOpen(false));
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && filterPanel && !filterPanel.hidden) {
        setFilterPanelOpen(false);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", initServicesPage);
})();
