/**
 * STEPUP SHOES - Core Shared Utilities, Storage Helpers, Order & Support Flows, and Footer Renderer
 */

const StepUpApp = (() => {
  function getBasePath() {
    return document.body?.dataset?.basePath || ".";
  }

  function resolvePath(relativePath) {
    const base = getBasePath().replace(/\/+$/, "");
    const clean = relativePath.replace(/^\/+/, "");
    return base === "." ? clean : `${base}/${clean}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return "₹0";
    const hasFraction = Math.abs(num % 1) > 0.001;
    return `₹${num.toLocaleString("en-IN", {
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: 2,
    })}`;
  }

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.warn(`Storage read failed for "${key}":`, err);
      return fallback;
    }
  }

  function writeStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (err) {
      console.warn(`Storage write failed for "${key}":`, err);
      return false;
    }
  }

  function seedDefaultData() {
    const { storageKeys, defaultProducts, defaultEnquiries } = STEPUP_CONFIG;
    const currencyFlagKey = "stepup_currency_inr_v1";

    if (!localStorage.getItem(storageKeys.products)) {
      writeStorage(storageKeys.products, defaultProducts);
      localStorage.setItem(currencyFlagKey, "1");
    } else if (!localStorage.getItem(currencyFlagKey)) {
      const existingProducts = readStorage(storageKeys.products, []);
      const defaultPriceMap = new Map(defaultProducts.map((p) => [p.id, p.price]));
      if (Array.isArray(existingProducts) && existingProducts.length) {
        const migratedProducts = existingProducts.map((prod) => {
          const inrPrice = defaultPriceMap.get(prod.id);
          if (inrPrice && Number(prod.price) < 500) {
            return { ...prod, price: inrPrice };
          }
          return prod;
        });
        writeStorage(storageKeys.products, migratedProducts);
      }
      const existingCart = readStorage(storageKeys.cart, []);
      if (Array.isArray(existingCart) && existingCart.length) {
        const migratedCart = existingCart.map((item) => {
          const inrPrice = defaultPriceMap.get(item.productId || item.id);
          if (inrPrice && Number(item.price) < 500) {
            return { ...item, price: inrPrice };
          }
          return item;
        });
        writeStorage(storageKeys.cart, migratedCart);
      }
      localStorage.setItem(currencyFlagKey, "1");
    }
    if (!localStorage.getItem(storageKeys.enquiries)) {
      writeStorage(storageKeys.enquiries, defaultEnquiries);
    }
    if (!localStorage.getItem(storageKeys.users)) {
      writeStorage(storageKeys.users, []);
    }
    if (!localStorage.getItem(storageKeys.orders)) {
      writeStorage(storageKeys.orders, []);
    }
    if (!localStorage.getItem(storageKeys.cart)) {
      writeStorage(storageKeys.cart, []);
    }
  }

  function getProducts() {
    return readStorage(STEPUP_CONFIG.storageKeys.products, STEPUP_CONFIG.defaultProducts);
  }

  function saveProducts(products) {
    return writeStorage(STEPUP_CONFIG.storageKeys.products, products);
  }

  function getEnquiries() {
    return readStorage(STEPUP_CONFIG.storageKeys.enquiries, STEPUP_CONFIG.defaultEnquiries);
  }

  function saveEnquiries(enquiries) {
    return writeStorage(STEPUP_CONFIG.storageKeys.enquiries, enquiries);
  }

  function getOrders() {
    return readStorage(STEPUP_CONFIG.storageKeys.orders, []);
  }

  function saveOrders(orders) {
    return writeStorage(STEPUP_CONFIG.storageKeys.orders, orders);
  }

  function getCart() {
    return readStorage(STEPUP_CONFIG.storageKeys.cart, []);
  }

  function saveCart(cart) {
    const ok = writeStorage(STEPUP_CONFIG.storageKeys.cart, cart);
    updateCartBadge();
    return ok;
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
  }

  function updateCartBadge() {
    const badge = document.getElementById("nav-cart-count");
    if (badge) {
      badge.textContent = String(getCartCount());
    }
  }

  function addToCart(productId, selectedSize = null) {
    const product = getProducts().find((item) => item.id === productId);
    if (!product) return;

    const sizes = product.sizes && product.sizes.length ? product.sizes : ["UK 7", "UK 8", "UK 9", "UK 10"];
    const size = selectedSize || sizes[0];
    const cart = getCart();
    const existing = cart.find((item) => item.productId === productId && item.size === size);

    if (existing) {
      existing.qty = Math.min(10, (Number(existing.qty) || 1) + 1);
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        category: product.category,
        price: Number(product.price) || 0,
        image: product.image || "sports-shoes.jpg",
        size,
        qty: 1,
      });
    }

    saveCart(cart);
    showToast(`${product.name} (${size}) added to cart!`, "success");
  }

  function getUsers() {
    return readStorage(STEPUP_CONFIG.storageKeys.users, []);
  }

  function saveUsers(users) {
    return writeStorage(STEPUP_CONFIG.storageKeys.users, users);
  }

  function getCurrentUser() {
    return readStorage(STEPUP_CONFIG.storageKeys.currentUser, null);
  }

  function getAdminSession() {
    return readStorage(STEPUP_CONFIG.storageKeys.adminSession, null);
  }

  function isLoggedIn() {
    return Boolean(getCurrentUser() || getAdminSession());
  }

  function isAuthPage() {
    return document.body?.dataset?.authPage === "true";
  }

  function shouldRenderHeaderFooter() {
    if (!isAuthPage()) return true;
    return isLoggedIn();
  }

  function showToast(message, type = "info") {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const icon =
      type === "success"
        ? "fa-circle-check"
        : type === "error"
          ? "fa-circle-exclamation"
          : "fa-circle-info";

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  function renderFooter() {
    const mount = document.getElementById("footer-placeholder");
    if (!mount) return;

    if (!shouldRenderHeaderFooter()) {
      mount.innerHTML = "";
      mount.style.display = "none";
      return;
    }

    mount.style.display = "";
    const { brand, socialLinks } = STEPUP_CONFIG;

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-brand">
              <a href="${resolvePath("index.html")}" class="brand-logo">
                <img src="${resolvePath("assets/images/logo.png")}" alt="${escapeHtml(brand.name)} logo" />
                <span class="brand-wordmark">STEPUP <span>SHOES</span></span>
              </a>
              <p>${escapeHtml(brand.description)}</p>
              <div class="footer-services-cta">
                <a href="${resolvePath("pages/products.html")}" class="btn btn-primary btn-sm">
                  <i class="fa-solid fa-shoe-prints"></i> Explore Products
                </a>
              </div>
            </div>

            <div>
              <h4 class="footer-heading">Quick Links</h4>
              <ul class="footer-links">
                <li><a href="${resolvePath("index.html")}"><i class="fa-solid fa-angle-right"></i> Home</a></li>
                <li><a href="${resolvePath("pages/about.html")}"><i class="fa-solid fa-angle-right"></i> About Us</a></li>
                <li><a href="${resolvePath("pages/products.html")}"><i class="fa-solid fa-angle-right"></i> Products</a></li>
                <li><a href="${resolvePath("pages/contact.html")}"><i class="fa-solid fa-angle-right"></i> Contact Us</a></li>
              </ul>
            </div>

            <div>
              <h4 class="footer-heading">Account &amp; Demo</h4>
              <ul class="footer-links">
                <li><a href="${resolvePath("pages/login.html")}"><i class="fa-solid fa-angle-right"></i> Login Portal</a></li>
                <li><a href="${resolvePath("pages/user-login.html")}"><i class="fa-solid fa-angle-right"></i> User Login</a></li>
                <li><a href="${resolvePath("pages/user-register.html")}"><i class="fa-solid fa-angle-right"></i> User Register</a></li>
                <li><a href="${resolvePath("pages/admin-login.html")}"><i class="fa-solid fa-angle-right"></i> Admin Login</a></li>
              </ul>
            </div>

            <div>
              <h4 class="footer-heading">Connect With Us</h4>
              <p style="color: var(--text-inverse-muted); font-size: 0.9rem;">
                Follow our latest footwear drops, styling lookbooks, and behind-the-scenes craft.
              </p>
              <div class="social-list" aria-label="Social Media Links">
                <a
                  href="${escapeHtml(socialLinks.youtube)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="social-btn"
                  aria-label="YouTube"
                  title="YouTube"
                >
                  <i class="fa-brands fa-youtube"></i>
                </a>
                <a
                  href="${escapeHtml(socialLinks.facebook)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="social-btn"
                  aria-label="Facebook"
                  title="Facebook"
                >
                  <i class="fa-brands fa-facebook-f"></i>
                </a>
                <a
                  href="${escapeHtml(socialLinks.instagram)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="social-btn"
                  aria-label="Instagram"
                  title="Instagram"
                >
                  <i class="fa-brands fa-instagram"></i>
                </a>
              </div>
              <ul class="footer-contact-list">
                <li>
                  <i class="fa-solid fa-phone"></i>
                  <a href="tel:${escapeHtml(brand.phoneHref || brand.phoneDisplay)}">${escapeHtml(brand.phoneDisplay)}</a>
                </li>
                <li>
                  <i class="fa-solid fa-envelope"></i>
                  <a href="mailto:${escapeHtml(brand.email)}">${escapeHtml(brand.email)}</a>
                </li>
                <li><i class="fa-solid fa-location-dot"></i><span>${escapeHtml(brand.address)}</span></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <p>&copy; ${brand.copyrightYear} ${escapeHtml(brand.name)}. All rights reserved.</p>
            <div class="footer-bottom-links">
              <a href="${resolvePath("pages/products.html")}">All Footwear Products</a>
              <a href="${resolvePath("pages/contact.html")}">WhatsApp Support (8760114592)</a>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  function createHomeProductCardHtml(product) {
    const imgSrc = resolvePath(`assets/images/${product.image || "sports-shoes.jpg"}`);
    const badgeHtml = product.badge
      ? `<span class="product-badge">${escapeHtml(product.badge)}</span>`
      : "";
    const targetUrl = product.categorySlug
      ? resolvePath(`pages/products.html?category=${encodeURIComponent(product.categorySlug)}#catalog-section`)
      : resolvePath("pages/products.html");

    return `
      <a href="${targetUrl}" class="product-card product-card-home-link" data-product-id="${escapeHtml(product.id)}">
        <div class="product-card-media">
          <img
            src="${escapeHtml(imgSrc)}"
            alt="${escapeHtml(product.name)} - ${escapeHtml(product.category)}"
            loading="lazy"
          />
          ${badgeHtml}
          <span class="product-category-pill">${escapeHtml(product.category)}</span>
        </div>
        <div class="product-card-body">
          <h3 class="product-card-title">${escapeHtml(product.name)}</h3>
          <p class="product-card-desc">${escapeHtml(product.shortDesc)}</p>
        </div>
      </a>
    `;
  }

  function createProductCardHtml(product) {
    const imgSrc = resolvePath(`assets/images/${product.image || "sports-shoes.jpg"}`);
    const badgeHtml = product.badge
      ? `<span class="product-badge">${escapeHtml(product.badge)}</span>`
      : "";

    return `
      <article class="product-card" data-product-id="${escapeHtml(product.id)}">
        <div class="product-card-media">
          <img
            src="${escapeHtml(imgSrc)}"
            alt="${escapeHtml(product.name)} - ${escapeHtml(product.category)}"
            loading="lazy"
          />
          ${badgeHtml}
          <span class="product-category-pill">${escapeHtml(product.category)}</span>
        </div>
        <div class="product-card-body">
          <div class="product-card-top">
            <h3 class="product-card-title">${escapeHtml(product.name)}</h3>
            <span class="product-card-price">${formatPrice(product.price)}</span>
          </div>
          <p class="product-card-desc">${escapeHtml(product.shortDesc)}</p>
          <div class="product-card-actions">
            <div class="product-card-buy-row">
              <button
                type="button"
                class="btn btn-primary btn-sm js-add-to-cart"
                data-product-id="${escapeHtml(product.id)}"
              >
                <i class="fa-solid fa-cart-plus"></i> Add to Cart
              </button>
              <button
                type="button"
                class="btn btn-outline-dark btn-sm js-view-product product-details-btn"
                data-product-id="${escapeHtml(product.id)}"
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function ensureSharedModal() {
    let modal = document.getElementById("product-detail-modal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "product-detail-modal";
    modal.className = "modal-backdrop";
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-product-title">
        <button type="button" class="modal-close" id="modal-close-btn" aria-label="Close modal">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div id="product-modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.closest("#modal-close-btn")) {
        closeSharedModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("open")) {
        closeSharedModal();
      }
    });

    return modal;
  }

  function closeSharedModal() {
    const modal = document.getElementById("product-detail-modal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function openProductModal(productId) {
    const products = getProducts();
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    const modal = ensureSharedModal();
    const body = document.getElementById("product-modal-body");
    const sizes = (product.sizes && product.sizes.length ? product.sizes : ["UK 7", "UK 8", "UK 9", "UK 10"])
      .map((sz) => `<span class="size-chip">${escapeHtml(sz)}</span>`)
      .join("");

    body.innerHTML = `
      <div class="product-modal-grid">
        <div class="product-modal-media">
          <img
            src="${escapeHtml(resolvePath(`assets/images/${product.image || "sports-shoes.jpg"}`))}"
            alt="${escapeHtml(product.name)}"
          />
        </div>
        <div class="product-modal-content">
          <span class="product-modal-cat">${escapeHtml(product.category)}</span>
          <h2 id="modal-product-title">${escapeHtml(product.name)}</h2>
          <div class="product-modal-price">${formatPrice(product.price)}</div>
          <p style="color: var(--text-secondary); font-size: 0.94rem;">
            ${escapeHtml(product.details || product.shortDesc)}
          </p>
          <div class="product-modal-specs">
            <div><strong>Collection:</strong> ${escapeHtml(product.columnGroup || "STEPUP Signature")}</div>
            <div><strong>Colorway:</strong> ${escapeHtml((product.colors && product.colors[0]) || "Black / Orange")}</div>
            <div>
              <strong>Available Sizes:</strong>
              <div class="size-chips" style="margin-top: 6px;">${sizes}</div>
            </div>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px;">
            <button
              type="button"
              class="btn btn-primary js-add-to-cart"
              data-product-id="${escapeHtml(product.id)}"
            >
              <i class="fa-solid fa-cart-plus"></i> Add to Cart
            </button>
            <a
              href="${resolvePath(`pages/contact.html?category=${encodeURIComponent(product.category)}&product=${encodeURIComponent(product.name)}`)}"
              class="btn btn-outline-dark"
            >
              <i class="fa-brands fa-whatsapp"></i> Enquiry
            </a>
          </div>
        </div>
      </div>
    `;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function openBuyModal(productId) {
    const product = getProducts().find((item) => item.id === productId);
    if (!product) return;

    const modal = ensureSharedModal();
    const body = document.getElementById("product-modal-body");
    const activeUser = getCurrentUser();
    const sizes = product.sizes && product.sizes.length ? product.sizes : ["UK 7", "UK 8", "UK 9", "UK 10"];

    body.innerHTML = `
      <div class="order-modal-body">
        <span class="product-modal-cat">Buy Now (Demo Checkout)</span>
        <h2 id="modal-product-title" style="font-family: var(--font-display); font-size: 1.55rem; margin: 4px 0 14px;">
          Buy ${escapeHtml(product.name)}
        </h2>

        <div class="order-summary-strip">
          <img
            src="${escapeHtml(resolvePath(`assets/images/${product.image || "sports-shoes.jpg"}`))}"
            alt="${escapeHtml(product.name)}"
          />
          <div style="flex: 1;">
            <strong style="font-family: var(--font-display); display: block;">${escapeHtml(product.name)}</strong>
            <span style="font-size: 0.84rem; color: var(--text-secondary);">${escapeHtml(product.category)}</span>
          </div>
          <strong style="font-family: var(--font-display); color: var(--accent); font-size: 1.15rem;">
            ${formatPrice(product.price)}
          </strong>
        </div>

        <form id="quick-order-form" style="display: flex; flex-direction: column; gap: 14px;">
          <div class="modal-form-row-2">
            <div>
              <label for="order-size" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Select Size</label>
              <select id="order-size" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required>
                ${sizes.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label for="order-qty" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Quantity</label>
              <input type="number" id="order-qty" value="1" min="1" max="10" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required />
            </div>
          </div>

          <div class="modal-form-row-2">
            <div>
              <label for="order-name" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Full Name</label>
              <input type="text" id="order-name" value="${escapeHtml(activeUser?.fullName || "")}" placeholder="Your name" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required />
            </div>
            <div>
              <label for="order-mobile" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Mobile Number</label>
              <input type="tel" id="order-mobile" value="${escapeHtml(activeUser?.mobile || "")}" placeholder="10-digit mobile number" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required />
            </div>
          </div>

          <div>
            <label for="order-address" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Delivery Address</label>
            <textarea id="order-address" rows="2" placeholder="Street, city, pincode" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required></textarea>
          </div>

          <div id="order-confirm-box" style="display: none; background: var(--success-bg); border: 1px solid rgba(16,185,129,0.35); border-radius: 8px; padding: 14px; font-size: 0.9rem;"></div>

          <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px;">
            <button type="submit" class="btn btn-primary">
              <i class="fa-solid fa-check"></i> Confirm Buy
            </button>
            <button type="button" class="btn btn-outline-dark" id="order-cancel-btn">Cancel</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById("order-cancel-btn")?.addEventListener("click", closeSharedModal);

    document.getElementById("quick-order-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const size = document.getElementById("order-size").value;
      const qty = Math.max(1, parseInt(document.getElementById("order-qty").value, 10) || 1);
      const customerName = document.getElementById("order-name").value.trim();
      const customerMobile = document.getElementById("order-mobile").value.replace(/[\s\-()+]/g, "");
      const address = document.getElementById("order-address").value.trim();

      if (customerName.length < 2 || !/^\d{10,15}$/.test(customerMobile) || address.length < 5) {
        showToast("Please enter a valid name, 10-15 digit mobile number, and delivery address.", "error");
        return;
      }

      const total = Number(product.price) * qty;
      const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      const orders = getOrders();
      orders.unshift({
        id: orderId,
        productId: product.id,
        productName: product.name,
        category: product.category,
        size,
        qty,
        total,
        customerName,
        customerMobile,
        address,
        status: "Placed",
        createdAt: new Date().toISOString(),
      });
      saveOrders(orders);

      const waOrderMsg = `Hello STEPUP SHOES,

New Shoe Order (${orderId}):
Shoe: ${product.name} (${product.category})
Size: ${size} | Qty: ${qty}
Total: ${formatPrice(total)}
Name: ${customerName}
Mobile: ${customerMobile}
Address: ${address}`;
      const waOrderUrl = `https://wa.me/${STEPUP_CONFIG.ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(waOrderMsg)}`;

      const confirmBox = document.getElementById("order-confirm-box");
      if (confirmBox) {
        confirmBox.style.display = "block";
        confirmBox.innerHTML = `
          <strong>Order Placed (Demo): ${escapeHtml(orderId)}</strong><br/>
          ${escapeHtml(product.name)} (${escapeHtml(size)} &times; ${qty}) &mdash; <strong>${formatPrice(total)}</strong><br/>
          <a href="${waOrderUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="margin-top: 10px;">
            <i class="fa-brands fa-whatsapp"></i> Send Order Details on WhatsApp
          </a>
        `;
      }
      showToast(`Order ${orderId} placed!`, "success");
    });

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function openSupportModal() {
    const modal = ensureSharedModal();
    const body = document.getElementById("product-modal-body");
    const activeUser = getCurrentUser();

    body.innerHTML = `
      <div class="order-modal-body">
        <span class="product-modal-cat">WhatsApp Support (+91 87601 14592)</span>
        <h2 id="modal-product-title" style="font-family: var(--font-display); font-size: 1.55rem; margin: 4px 0 8px;">
          Report a Problem or Ask a Question
        </h2>
        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 18px;">
          Enter your details and question or problem below. It will prepare a WhatsApp message to <strong>8760114592</strong> for you to review and send.
        </p>

        <form id="quick-support-form" style="display: flex; flex-direction: column; gap: 14px;">
          <div class="modal-form-row-2">
            <div>
              <label for="support-name" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Your Name</label>
              <input type="text" id="support-name" value="${escapeHtml(activeUser?.fullName || "")}" placeholder="Your name" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required />
            </div>
            <div>
              <label for="support-mobile" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Your Mobile Number</label>
              <input type="tel" id="support-mobile" value="${escapeHtml(activeUser?.mobile || "")}" placeholder="Your mobile number" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required />
            </div>
          </div>

          <div>
            <label for="support-topic" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Problem / Question Type</label>
            <select id="support-topic" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required>
              <option value="General Question">General Question</option>
              <option value="Order Problem / Issue">Order Problem / Issue</option>
              <option value="Sizing & Fit Help">Sizing &amp; Fit Help</option>
              <option value="Return / Exchange Query">Return / Exchange Query</option>
            </select>
          </div>

          <div>
            <label for="support-message" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Problem Details or Question</label>
            <textarea id="support-message" rows="3" placeholder="Describe your problem or ask any question..." style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required></textarea>
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <button type="submit" class="btn btn-primary">
              <i class="fa-brands fa-whatsapp"></i> Send via WhatsApp (8760114592)
            </button>
            <button type="button" class="btn btn-outline-dark" id="support-cancel-btn">Close</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById("support-cancel-btn")?.addEventListener("click", closeSharedModal);

    document.getElementById("quick-support-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("support-name").value.trim();
      const mobile = document.getElementById("support-mobile").value.replace(/[\s\-()+]/g, "");
      const topic = document.getElementById("support-topic").value;
      const details = document.getElementById("support-message").value.trim();

      if (name.length < 2 || !/^\d{10,15}$/.test(mobile) || details.length < 5) {
        showToast("Please enter your name, valid mobile number, and problem/question details.", "error");
        return;
      }

      const enquiries = getEnquiries();
      enquiries.unshift({
        id: `enq-${Date.now()}`,
        name,
        mobile,
        email: activeUser?.email || "whatsapp-support@stepupshoes.demo",
        category: topic,
        message: details,
        status: "Pending",
        createdAt: new Date().toISOString(),
      });
      saveEnquiries(enquiries);

      const message = `Hello STEPUP SHOES,

Name: ${name}
Mobile: ${mobile}
Topic: ${topic}
Question / Problem Details: ${details}`;

      const whatsappURL = `https://wa.me/${STEPUP_CONFIG.ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      showToast("Opening WhatsApp chat with 8760114592...", "success");
      window.open(whatsappURL, "_blank", "noopener,noreferrer");
      closeSharedModal();
    });

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function renderFloatingSupportButton() {
    if (document.getElementById("floating-support-btn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "floating-support-btn";
    btn.className = "floating-support-btn";
    btn.setAttribute("aria-label", "Problem or Questions? WhatsApp Support");
    btn.title = "Problem / Questions? WhatsApp Support";
    btn.innerHTML = `<i class="fa-brands fa-whatsapp"></i><span>Problem / Questions?</span>`;
    btn.addEventListener("click", openSupportModal);
    document.body.appendChild(btn);
  }

  function renderBackToTopButton() {
    if (document.getElementById("back-to-top-btn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "back-to-top-btn";
    btn.className = "back-to-top-btn";
    btn.setAttribute("aria-label", "Back to top");
    btn.title = "Back to top";
    btn.innerHTML = `<i class="fa-solid fa-arrow-up"></i>`;

    const toggleVisibility = () => {
      btn.classList.toggle("visible", window.scrollY > 260);
    };

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    document.body.appendChild(btn);
    toggleVisibility();
  }

  function openCartModal() {
    const modal = ensureSharedModal();
    const body = document.getElementById("product-modal-body");
    const cart = getCart();
    const activeUser = getCurrentUser();

    if (!cart.length) {
      body.innerHTML = `
        <div class="order-modal-body" style="text-align: center; padding: 40px 24px;">
          <i class="fa-solid fa-cart-shopping" style="font-size: 2.4rem; color: var(--accent); margin-bottom: 14px;"></i>
          <h2 id="modal-product-title" style="font-family: var(--font-display); font-size: 1.45rem; margin-bottom: 8px;">
            Your Cart is Empty
          </h2>
          <p style="color: var(--text-secondary); font-size: 0.92rem; margin-bottom: 20px;">
            Click "Add to Cart" on any shoe to save items here.
          </p>
          <a href="${resolvePath("pages/products.html")}" class="btn btn-primary">
            <i class="fa-solid fa-shoe-prints"></i> Browse Footwear
          </a>
        </div>
      `;
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      return;
    }

    const total = cart.reduce((sum, item) => sum + Number(item.price) * (Number(item.qty) || 1), 0);
    const itemsHtml = cart
      .map(
        (item, idx) => `
        <div class="cart-item-row">
          <img
            src="${escapeHtml(resolvePath(`assets/images/${item.image || "sports-shoes.jpg"}`))}"
            alt="${escapeHtml(item.name)}"
          />
          <div class="cart-item-info">
            <strong>${escapeHtml(item.name)}</strong>
            <span>${escapeHtml(item.size)} &bull; ${formatPrice(item.price)}</span>
          </div>
          <div class="cart-qty-control">
            <button type="button" class="cart-qty-btn js-cart-dec" data-cart-index="${idx}" aria-label="Decrease quantity">-</button>
            <span style="min-width: 20px; text-align: center; font-weight: 700;">${Number(item.qty) || 1}</span>
            <button type="button" class="cart-qty-btn js-cart-inc" data-cart-index="${idx}" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="cart-remove-btn js-cart-remove" data-cart-index="${idx}" aria-label="Remove item">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      `
      )
      .join("");

    body.innerHTML = `
      <div class="order-modal-body">
        <span class="product-modal-cat">Shopping Cart (${getCartCount()} items)</span>
        <h2 id="modal-product-title" style="font-family: var(--font-display); font-size: 1.5rem; margin: 4px 0 14px;">
          Your Footwear Cart
        </h2>

        <div class="cart-items-list">${itemsHtml}</div>

        <div class="cart-summary-bar">
          <strong>Total Amount</strong>
          <strong style="font-family: var(--font-display); color: var(--accent); font-size: 1.25rem;">
            ${formatPrice(total)}
          </strong>
        </div>

        <form id="cart-checkout-form" style="display: flex; flex-direction: column; gap: 12px;">
          <div class="modal-form-row-2">
            <div>
              <label for="cart-buyer-name" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Full Name</label>
              <input type="text" id="cart-buyer-name" value="${escapeHtml(activeUser?.fullName || "")}" placeholder="Your name" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required />
            </div>
            <div>
              <label for="cart-buyer-mobile" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Mobile Number</label>
              <input type="tel" id="cart-buyer-mobile" value="${escapeHtml(activeUser?.mobile || "")}" placeholder="10-digit mobile number" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required />
            </div>
          </div>

          <div>
            <label for="cart-buyer-address" style="display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">Delivery Address</label>
            <textarea id="cart-buyer-address" rows="2" placeholder="Street, city, pincode" style="width: 100%; padding: 10px 12px; border: 1.5px solid var(--border-light); border-radius: 8px;" required></textarea>
          </div>

          <div id="cart-confirm-box" style="display: none; background: var(--success-bg); border: 1px solid rgba(16,185,129,0.35); border-radius: 8px; padding: 14px; font-size: 0.9rem;"></div>

          <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px;">
            <button type="submit" class="btn btn-primary">
              <i class="fa-solid fa-bag-shopping"></i> Buy All (${formatPrice(total)})
            </button>
            <button type="button" class="btn btn-outline-dark" id="cart-clear-btn">Clear Cart</button>
          </div>
        </form>
      </div>
    `;

    body.querySelectorAll(".js-cart-dec").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-cart-index"));
        const nextCart = getCart();
        if (!nextCart[idx]) return;
        if (nextCart[idx].qty <= 1) {
          nextCart.splice(idx, 1);
        } else {
          nextCart[idx].qty -= 1;
        }
        saveCart(nextCart);
        openCartModal();
      });
    });

    body.querySelectorAll(".js-cart-inc").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-cart-index"));
        const nextCart = getCart();
        if (!nextCart[idx]) return;
        nextCart[idx].qty = Math.min(10, (Number(nextCart[idx].qty) || 1) + 1);
        saveCart(nextCart);
        openCartModal();
      });
    });

    body.querySelectorAll(".js-cart-remove").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-cart-index"));
        const nextCart = getCart();
        nextCart.splice(idx, 1);
        saveCart(nextCart);
        openCartModal();
      });
    });

    document.getElementById("cart-clear-btn")?.addEventListener("click", () => {
      saveCart([]);
      showToast("Cart cleared.", "info");
      openCartModal();
    });

    document.getElementById("cart-checkout-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const customerName = document.getElementById("cart-buyer-name").value.trim();
      const customerMobile = document.getElementById("cart-buyer-mobile").value.replace(/[\s\-()+]/g, "");
      const address = document.getElementById("cart-buyer-address").value.trim();

      if (customerName.length < 2 || !/^\d{10,15}$/.test(customerMobile) || address.length < 5) {
        showToast("Please enter a valid name, 10-15 digit mobile number, and delivery address.", "error");
        return;
      }

      const currentCart = getCart();
      if (!currentCart.length) return;

      const orders = getOrders();
      const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      const summaryLines = currentCart.map((it) => `${it.name} (${it.size} x ${it.qty})`).join(", ");
      const grandTotal = currentCart.reduce((s, it) => s + Number(it.price) * (Number(it.qty) || 1), 0);

      orders.unshift({
        id: orderId,
        productId: currentCart.map((i) => i.productId).join(","),
        productName: summaryLines,
        category: "Cart Checkout",
        size: currentCart.map((i) => i.size).join(", "),
        qty: currentCart.reduce((s, it) => s + (Number(it.qty) || 1), 0),
        total: grandTotal,
        customerName,
        customerMobile,
        address,
        status: "Placed",
        createdAt: new Date().toISOString(),
      });
      saveOrders(orders);
      saveCart([]);

      const waMsg = `Hello STEPUP SHOES,

New Cart Purchase (${orderId}):
Items: ${summaryLines}
Total: ${formatPrice(grandTotal)}
Name: ${customerName}
Mobile: ${customerMobile}
Address: ${address}`;
      const waUrl = `https://wa.me/${STEPUP_CONFIG.ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`;

      const confirmBox = document.getElementById("cart-confirm-box");
      if (confirmBox) {
        confirmBox.style.display = "block";
        confirmBox.innerHTML = `
          <strong>Purchase Confirmed (Demo): ${escapeHtml(orderId)}</strong><br/>
          Total: <strong>${formatPrice(grandTotal)}</strong><br/>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="margin-top: 10px;">
            <i class="fa-brands fa-whatsapp"></i> Send Order Details on WhatsApp
          </a>
        `;
      }
      showToast(`Purchase ${orderId} confirmed!`, "success");
    });

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function bindGlobalProductButtons() {
    document.addEventListener("click", (event) => {
      const viewTrigger = event.target.closest(".js-view-product");
      if (viewTrigger) {
        const productId = viewTrigger.getAttribute("data-product-id");
        if (productId) openProductModal(productId);
        return;
      }

      const buyTrigger = event.target.closest(".js-buy-product");
      if (buyTrigger) {
        const productId = buyTrigger.getAttribute("data-product-id");
        if (productId) openBuyModal(productId);
        return;
      }

      const cartTrigger = event.target.closest(".js-add-to-cart");
      if (cartTrigger) {
        const productId = cartTrigger.getAttribute("data-product-id");
        if (productId) addToCart(productId);
      }
    });
  }

  function renderFeaturedProductsHome() {
    const container = document.getElementById("featured-products-grid");
    if (!container) return;

    const products = getProducts();
    const featured = products.filter((p) => p.featured).slice(0, 6);
    const listToShow = featured.length ? featured : products.slice(0, 6);

    container.innerHTML = listToShow.map(createHomeProductCardHtml).join("");
  }

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;
        event.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    seedDefaultData();
    document.body?.classList.toggle("auth-clean-layout", !shouldRenderHeaderFooter());
    renderFooter();
    renderFloatingSupportButton();
    renderBackToTopButton();
    renderFeaturedProductsHome();
    bindGlobalProductButtons();
    updateCartBadge();
    initSmoothScroll();
  });

  return {
    getBasePath,
    resolvePath,
    escapeHtml,
    formatPrice,
    readStorage,
    writeStorage,
    seedDefaultData,
    getProducts,
    saveProducts,
    getEnquiries,
    saveEnquiries,
    getOrders,
    saveOrders,
    getCart,
    saveCart,
    getCartCount,
    updateCartBadge,
    addToCart,
    getUsers,
    saveUsers,
    getCurrentUser,
    getAdminSession,
    isLoggedIn,
    isAuthPage,
    shouldRenderHeaderFooter,
    showToast,
    createProductCardHtml,
    openProductModal,
    openBuyModal,
    openOrderModal: openBuyModal,
    openCartModal,
    openSupportModal,
  };
})();
