/**
 * STEPUP SHOES - Reusable Sticky Navigation Bar & Products Mega Dropdown
 */

(() => {
  const MENU_SUBTITLES = {
    "sports-shoes": "Court grip, agility & multi-sport traction",
    "running-shoes": "Nitrogen-foam cushioning for daily miles",
    "casual-shoes": "Suede & leather silhouettes for everyday",
    sneakers: "Low-top street icons & contrast trims",
    "formal-shoes": "Sleek cap-toe Oxfords for milestones",
    "party-wear-shoes": "High-gloss monk straps & evening styles",
  };

  function buildMegaDropdownHtml() {
    const featuredIds = new Set([
      "sports-shoes",
      "running-shoes",
      "casual-shoes",
      "sneakers",
      "formal-shoes",
      "party-wear-shoes",
    ]);

    const allItems = STEPUP_CONFIG.serviceColumns.flatMap((col) => col.items);
    const featuredItems = allItems.filter((item) => featuredIds.has(item.id));
    const gridItems = (featuredItems.length >= 6 ? featuredItems : allItems).slice(0, 6);

    const cardsHtml = gridItems
      .map((item) => {
        const imgPath = StepUpApp.resolvePath(`assets/images/${item.image}`);
        const targetUrl = StepUpApp.resolvePath(
          `pages/products.html?category=${encodeURIComponent(item.id)}#catalog-section`
        );
        const subtitle = MENU_SUBTITLES[item.id] || item.shortDesc;

        return `
          <a href="${targetUrl}" class="mega-category-item">
            <div class="mega-category-thumb">
              <img src="${imgPath}" alt="${StepUpApp.escapeHtml(item.title)}" />
            </div>
            <div class="mega-category-info">
              <h5>${StepUpApp.escapeHtml(item.title)}</h5>
              <p>${StepUpApp.escapeHtml(subtitle)}</p>
            </div>
          </a>
        `;
      })
      .join("");

    return `
      <div class="mega-dropdown" id="services-mega-dropdown" role="region" aria-label="Product Categories">
        <div class="mega-dropdown-inner">
          <div class="mega-categories-grid">
            ${cardsHtml}
          </div>
          <a href="${StepUpApp.resolvePath("pages/products.html")}" class="mega-all-products-banner">
            <strong>All Products</strong>
            <span>Browse our complete footwear collection across every sport, street, and formal style.</span>
          </a>
        </div>
      </div>
    `;
  }

  function buildMobileShopLinksHtml() {
    const featuredIds = new Set([
      "sports-shoes",
      "running-shoes",
      "casual-shoes",
      "sneakers",
      "formal-shoes",
      "party-wear-shoes",
    ]);
    const allItems = STEPUP_CONFIG.serviceColumns.flatMap((col) => col.items);
    const featuredItems = allItems.filter((item) => featuredIds.has(item.id));
    const items = (featuredItems.length >= 6 ? featuredItems : allItems).slice(0, 6);

    return `
      <div class="mobile-shop-grid">
        ${items
          .map(
            (item) => `
          <a href="${StepUpApp.resolvePath(`pages/products.html?category=${encodeURIComponent(item.id)}#catalog-section`)}" class="mobile-shop-item">
            <img src="${StepUpApp.resolvePath(`assets/images/${item.image}`)}" alt="${StepUpApp.escapeHtml(item.title)}" />
            <div>
              <strong>${StepUpApp.escapeHtml(item.title)}</strong>
              <span>${StepUpApp.escapeHtml(MENU_SUBTITLES[item.id] || item.shortDesc)}</span>
            </div>
          </a>
        `
          )
          .join("")}
      </div>
      <a href="${StepUpApp.resolvePath("pages/products.html")}" class="mobile-shop-all">
        <strong>All Products</strong>
        <span>Browse complete footwear collection</span>
      </a>
    `;
  }

  function buildMobileCategoryTabsHtml(activePage) {
    const params = new URLSearchParams(window.location.search);
    const currentCat = params.get("category") || "all";
    const tabs = [
      { id: "all", label: "ALL", url: StepUpApp.resolvePath("pages/products.html") },
      ...STEPUP_CONFIG.serviceColumns
        .flatMap((col) => col.items)
        .map((item) => ({
          id: item.id,
          label: item.title.replace(/\s*Shoes$/i, "").toUpperCase(),
          url: StepUpApp.resolvePath(`pages/products.html?category=${encodeURIComponent(item.id)}#catalog-section`),
        })),
    ];

    return tabs
      .map((tab) => {
        const isActive =
          activePage === "home"
            ? tab.id === "all"
            : (activePage === "products" || activePage === "services") && currentCat === tab.id;
        return `
          <a href="${tab.url}" class="mobile-cat-tab ${isActive ? "active" : ""}" data-cat="${StepUpApp.escapeHtml(tab.id)}">
            ${StepUpApp.escapeHtml(tab.label)}
          </a>
        `;
      })
      .join("");
  }

  function renderNavbar() {
    const mount = document.getElementById("navbar-placeholder");
    if (!mount) return;

    if (!StepUpApp.shouldRenderHeaderFooter()) {
      mount.innerHTML = "";
      mount.style.display = "none";
      return;
    }

    mount.style.display = "";
    const activePage = document.body?.dataset?.page || "home";
    const currentUser = StepUpApp.getCurrentUser();
    const adminSession = StepUpApp.getAdminSession();
    const isAuthActive = activePage === "user-auth" || activePage === "admin" || activePage === "login";
    const loginDot = currentUser || adminSession ? ' <span class="login-status-dot" title="Active demo session"></span>' : "";
    const accountLabel = (currentUser?.fullName || currentUser?.name || adminSession?.displayName || "Login").trim().split(/\s+/)[0];
    const searchParam = new URLSearchParams(window.location.search).get("search") || "";

    mount.innerHTML = `
      <header class="site-header" id="site-header">
        <div class="container navbar">
          <a href="${StepUpApp.resolvePath("index.html")}" class="brand-logo" aria-label="STEPUP SHOES Home">
            <img src="${StepUpApp.resolvePath("assets/images/logo.png")}" alt="STEPUP SHOES Logo" />
            <span class="brand-wordmark">STEPUP <span>SHOES</span></span>
          </a>

          <nav aria-label="Primary Navigation">
            <ul class="nav-menu" id="primary-nav-menu">
              <li class="mobile-drawer-header">
                <span class="brand-wordmark">STEPUP <span>SHOES</span></span>
                <button type="button" class="mobile-drawer-close" id="mobile-drawer-close" aria-label="Close menu">
                  <i class="fa-solid fa-xmark"></i>
                </button>
              </li>

              <li class="nav-item">
                <a
                  href="${StepUpApp.resolvePath("index.html")}"
                  class="nav-link ${activePage === "home" ? "active" : ""}"
                >
                  Home
                </a>
              </li>

              <li class="nav-item">
                <a
                  href="${StepUpApp.resolvePath("pages/about.html")}"
                  class="nav-link ${activePage === "about" ? "active" : ""}"
                >
                  About Us
                </a>
              </li>

              <li class="nav-item" id="services-nav-item">
                <button
                  type="button"
                  class="nav-link ${activePage === "products" || activePage === "services" ? "active" : ""}"
                  id="services-dropdown-toggle"
                  aria-expanded="false"
                  aria-controls="services-mega-dropdown"
                >
                  Products <i class="fa-solid fa-chevron-down"></i>
                </button>
                ${buildMegaDropdownHtml()}
              </li>

              <li class="nav-item">
                <a
                  href="${StepUpApp.resolvePath("pages/contact.html")}"
                  class="nav-link ${activePage === "contact" ? "active" : ""}"
                >
                  Contact Us
                </a>
              </li>

              <li class="nav-item nav-login-drawer">
                <a
                  href="${StepUpApp.resolvePath("pages/login.html")}"
                  class="nav-link nav-link-admin ${isAuthActive ? "active" : ""}"
                >
                  <i class="fa-regular fa-user"></i> Login${loginDot}
                </a>
              </li>
            </ul>
          </nav>

          <div class="navbar-right-controls">
            <button
              type="button"
              class="mobile-icon-btn"
              id="mobile-support-icon-btn"
              aria-label="WhatsApp Support"
              title="Support & Enquiries"
            >
              <i class="fa-brands fa-whatsapp"></i>
            </button>

            <button
              type="button"
              class="nav-cart-btn"
              id="nav-cart-btn"
              aria-label="Open Shopping Cart"
            >
              <i class="fa-solid fa-cart-shopping"></i>
              <span class="nav-cart-label">Cart</span>
              <span class="nav-cart-badge" id="nav-cart-count">0</span>
            </button>

            <a
              href="${StepUpApp.resolvePath("pages/login.html")}"
              class="nav-link nav-link-admin nav-login-desktop ${isAuthActive ? "active" : ""}"
            >
              <i class="fa-regular fa-user"></i> Login${loginDot}
            </a>
          </div>

          <button
            type="button"
            class="hamburger-btn"
            id="mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded="false"
            aria-controls="primary-nav-menu"
          >
            <i class="fa-solid fa-bars"></i>
          </button>
        </div>

        <div class="mobile-search-strip">
          <form class="mobile-search-form" id="mobile-search-form" role="search">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input
              type="search"
              id="mobile-nav-search"
              value="${StepUpApp.escapeHtml(searchParam)}"
              placeholder="Explore our Footwear Collection"
              aria-label="Explore our Footwear Collection"
            />
          </form>
          <button
            type="button"
            class="mobile-shop-btn"
            id="mobile-shop-btn"
            aria-expanded="false"
            aria-controls="mobile-shop-sheet"
          >
            Shop <i class="fa-solid fa-chevron-down"></i>
          </button>
        </div>

        <div class="mobile-shop-sheet" id="mobile-shop-sheet" aria-hidden="true">
          ${buildMobileShopLinksHtml()}
        </div>

        <div class="mobile-category-tabs" aria-label="Quick shoe categories">
          ${buildMobileCategoryTabsHtml(activePage)}
        </div>
      </header>

      <nav class="mobile-bottom-nav" id="mobile-bottom-nav" aria-label="Mobile Bottom Navigation">
        <a
          href="${StepUpApp.resolvePath("pages/products.html")}"
          class="mobile-bottom-link ${activePage === "products" || activePage === "services" ? "active" : ""}"
        >
          <span class="mobile-bottom-icon"><i class="fa-solid fa-table-cells-large"></i></span>
          <span class="mobile-bottom-label">Products</span>
        </a>
        <a
          href="${StepUpApp.resolvePath("index.html")}"
          class="mobile-bottom-link ${activePage === "home" ? "active" : ""}"
        >
          <span class="mobile-bottom-icon"><i class="fa-solid fa-house"></i></span>
          <span class="mobile-bottom-label">Home</span>
        </a>
        <a
          href="${StepUpApp.resolvePath("pages/contact.html")}"
          class="mobile-bottom-link ${activePage === "contact" ? "active" : ""}"
        >
          <span class="mobile-bottom-icon"><i class="fa-regular fa-comment-dots"></i></span>
          <span class="mobile-bottom-label">Contact</span>
        </a>
        <a
          href="${StepUpApp.resolvePath("pages/login.html")}"
          class="mobile-bottom-link ${isAuthActive ? "active" : ""}"
        >
          <span class="mobile-bottom-icon"><i class="fa-regular fa-user"></i></span>
          <span class="mobile-bottom-label">${StepUpApp.escapeHtml(accountLabel)}</span>
        </a>
      </nav>
    `;
  }

  function initNavbarInteractions() {
    const header = document.getElementById("site-header");
    const mobileBtn = document.getElementById("mobile-menu-toggle");
    const drawerCloseBtn = document.getElementById("mobile-drawer-close");
    const navMenu = document.getElementById("primary-nav-menu");
    const servicesItem = document.getElementById("services-nav-item");
    const servicesToggle = document.getElementById("services-dropdown-toggle");
    const megaDropdown = document.getElementById("services-mega-dropdown");
    const mobileShopBtn = document.getElementById("mobile-shop-btn");
    const mobileShopSheet = document.getElementById("mobile-shop-sheet");
    const mobileSearchForm = document.getElementById("mobile-search-form");
    const mobileSearchInput = document.getElementById("mobile-nav-search");

    if (!header || !mobileBtn || !navMenu || !servicesItem || !servicesToggle) return;

    function setDropdownState(open) {
      servicesItem.classList.toggle("dropdown-open", open);
      servicesToggle.setAttribute("aria-expanded", String(open));
    }

    function setMobileDrawerState(open) {
      navMenu.classList.toggle("open", open);
      mobileBtn.setAttribute("aria-expanded", String(open));
      const icon = mobileBtn.querySelector("i");
      if (icon) {
        icon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
      }
      document.body.style.overflow = open ? "hidden" : "";
    }

    function setMobileShopState(open) {
      if (!mobileShopBtn || !mobileShopSheet) return;
      mobileShopSheet.classList.toggle("open", open);
      mobileShopSheet.setAttribute("aria-hidden", String(!open));
      mobileShopBtn.classList.toggle("open", open);
      mobileShopBtn.setAttribute("aria-expanded", String(open));
    }

    // Click toggle for both desktop & mobile
    servicesToggle.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const willOpen = !servicesItem.classList.contains("dropdown-open");
      setDropdownState(willOpen);
    });

    // Close dropdown when choosing a category or All Products link
    if (megaDropdown) {
      megaDropdown.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          setDropdownState(false);
        });
      });
    }

    // Mobile Shop dropdown toggle
    if (mobileShopBtn && mobileShopSheet) {
      mobileShopBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        setMobileShopState(!mobileShopSheet.classList.contains("open"));
      });

      mobileShopSheet.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          setMobileShopState(false);
        });
      });
    }

    // Mobile search submission & live sync on products page
    if (mobileSearchForm && mobileSearchInput) {
      mobileSearchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = mobileSearchInput.value.trim();
        const pageSearchInput = document.getElementById("services-search-input");
        if (pageSearchInput) {
          pageSearchInput.value = query;
          pageSearchInput.dispatchEvent(new Event("input", { bubbles: true }));
          document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
          mobileSearchInput.blur();
          return;
        }
        const target = query
          ? `pages/products.html?search=${encodeURIComponent(query)}#catalog-section`
          : "pages/products.html";
        window.location.href = StepUpApp.resolvePath(target);
      });

      mobileSearchInput.addEventListener("input", () => {
        const pageSearchInput = document.getElementById("services-search-input");
        if (pageSearchInput) {
          pageSearchInput.value = mobileSearchInput.value;
          pageSearchInput.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
    }

    // Mobile hamburger drawer toggle
    mobileBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      setMobileShopState(false);
      setMobileDrawerState(!navMenu.classList.contains("open"));
    });

    if (drawerCloseBtn) {
      drawerCloseBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        setMobileDrawerState(false);
      });
    }

    // Close dropdown, mobile shop sheet & mobile drawer on outside click or Escape
    document.addEventListener("click", (event) => {
      if (!servicesItem.contains(event.target)) {
        setDropdownState(false);
      }
      if (
        mobileShopSheet &&
        mobileShopBtn &&
        mobileShopSheet.classList.contains("open") &&
        !mobileShopSheet.contains(event.target) &&
        !mobileShopBtn.contains(event.target)
      ) {
        setMobileShopState(false);
      }
      if (
        navMenu.classList.contains("open") &&
        !navMenu.contains(event.target) &&
        !mobileBtn.contains(event.target)
      ) {
        setMobileDrawerState(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setDropdownState(false);
        setMobileShopState(false);
        if (navMenu.classList.contains("open")) {
          setMobileDrawerState(false);
        }
      }
    });

    // Sticky scroll elevation
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 18);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderNavbar();
    initNavbarInteractions();
    if (typeof StepUpApp.updateCartBadge === "function") {
      StepUpApp.updateCartBadge();
    }
    const cartBtn = document.getElementById("nav-cart-btn");
    if (cartBtn && typeof StepUpApp.openCartModal === "function") {
      cartBtn.addEventListener("click", () => StepUpApp.openCartModal());
    }
    const mobileSupportBtn = document.getElementById("mobile-support-icon-btn");
    if (mobileSupportBtn && typeof StepUpApp.openSupportModal === "function") {
      mobileSupportBtn.addEventListener("click", () => StepUpApp.openSupportModal());
    }
  });
})();
