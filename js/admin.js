/**
 * STEPUP SHOES - Admin Dashboard Logic (localStorage Demo)
 * NOTE: Protected only by a client-side localStorage demo flag.
 * Real admin authentication and inventory persistence require a secure backend.
 */

(() => {
  function requireAdminSession() {
    const session = StepUpApp.getAdminSession();
    if (!session) {
      window.location.href = "admin-login.html";
      return null;
    }
    return session;
  }

  function getCategoryMeta(categorySlug) {
    for (const col of STEPUP_CONFIG.serviceColumns) {
      const found = col.items.find((item) => item.id === categorySlug);
      if (found) {
        return {
          title: found.title,
          slug: found.id,
          group: col.columnTitle,
          defaultImage: found.image,
        };
      }
    }
    return {
      title: "Sports Shoes",
      slug: "sports-shoes",
      group: "Sports & Performance",
      defaultImage: "sports-shoes.jpg",
    };
  }

  function updateKpis() {
    const products = StepUpApp.getProducts();
    const enquiries = StepUpApp.getEnquiries();
    const orders = StepUpApp.getOrders();
    const users = StepUpApp.getUsers();

    const elProd = document.getElementById("kpi-total-products");
    const elEnq = document.getElementById("kpi-total-enquiries");
    const elOrders = document.getElementById("kpi-total-orders");
    const elUsers = document.getElementById("kpi-total-users");

    if (elProd) elProd.textContent = String(products.length);
    if (elEnq) elEnq.textContent = String(enquiries.length);
    if (elOrders) elOrders.textContent = String(orders.length);
    if (elUsers) elUsers.textContent = String(users.length);
  }

  function renderProductsTable() {
    const tbody = document.getElementById("admin-products-tbody");
    if (!tbody) return;

    const products = StepUpApp.getProducts();
    if (!products.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 32px; color: var(--text-secondary);">
            No products in demo storage. Add a product or reset the demo catalog.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = products
      .map(
        (prod) => `
        <tr>
          <td>
            <img
              src="${StepUpApp.escapeHtml(StepUpApp.resolvePath(`assets/images/${prod.image || "sports-shoes.jpg"}`))}"
              alt="${StepUpApp.escapeHtml(prod.name)}"
              class="table-thumb"
            />
          </td>
          <td>
            <strong>${StepUpApp.escapeHtml(prod.name)}</strong>
            <div style="font-size: 0.78rem; color: var(--text-secondary);">
              ${StepUpApp.escapeHtml(prod.badge || "Standard")}
            </div>
          </td>
          <td>${StepUpApp.escapeHtml(prod.category)}</td>
          <td><strong>${StepUpApp.formatPrice(prod.price)}</strong></td>
          <td>${prod.featured ? '<span class="status-badge contacted">Featured</span>' : "Catalog"}</td>
          <td>
            <div class="action-btn-group">
              <button
                type="button"
                class="icon-action-btn delete js-delete-product"
                data-id="${StepUpApp.escapeHtml(prod.id)}"
                title="Delete product"
                aria-label="Delete ${StepUpApp.escapeHtml(prod.name)}"
              >
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `
      )
      .join("");
  }

  function renderEnquiriesTable() {
    const tbody = document.getElementById("admin-enquiries-tbody");
    if (!tbody) return;

    const enquiries = StepUpApp.getEnquiries();
    if (!enquiries.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 32px; color: var(--text-secondary);">
            No enquiries recorded yet. Submit one from the Contact Us page.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = enquiries
      .map((enq) => {
        const statusClass = (enq.status || "Pending").toLowerCase();
        const replyText = `Hello ${enq.name}, thank you for contacting STEPUP SHOES regarding ${enq.category}.`;
        const waReplyUrl = `https://wa.me/${STEPUP_CONFIG.ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(replyText)}`;

        return `
          <tr>
            <td>
              <strong>${StepUpApp.escapeHtml(enq.name)}</strong>
              <div style="font-size: 0.78rem; color: var(--text-secondary);">${StepUpApp.escapeHtml(enq.email)}</div>
            </td>
            <td>${StepUpApp.escapeHtml(enq.mobile)}</td>
            <td>${StepUpApp.escapeHtml(enq.category)}</td>
            <td style="max-width: 260px;">${StepUpApp.escapeHtml(enq.message)}</td>
            <td>
              <select
                class="status-select js-enquiry-status"
                data-id="${StepUpApp.escapeHtml(enq.id)}"
                aria-label="Update status for ${StepUpApp.escapeHtml(enq.name)}"
              >
                <option value="Pending" ${statusClass === "pending" ? "selected" : ""}>Pending</option>
                <option value="Reviewed" ${statusClass === "reviewed" ? "selected" : ""}>Reviewed</option>
                <option value="Contacted" ${statusClass === "contacted" ? "selected" : ""}>Contacted</option>
              </select>
            </td>
            <td>
              <div class="action-btn-group">
                <a
                  href="${waReplyUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="icon-action-btn"
                  title="Open Business WhatsApp"
                  aria-label="Open WhatsApp"
                >
                  <i class="fa-brands fa-whatsapp"></i>
                </a>
                <button
                  type="button"
                  class="icon-action-btn delete js-delete-enquiry"
                  data-id="${StepUpApp.escapeHtml(enq.id)}"
                  title="Delete enquiry"
                  aria-label="Delete enquiry from ${StepUpApp.escapeHtml(enq.name)}"
                >
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderOrdersTable() {
    const tbody = document.getElementById("admin-orders-tbody");
    if (!tbody) return;

    const orders = StepUpApp.getOrders();
    if (!orders.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 32px; color: var(--text-secondary);">
            No shoe orders placed yet. Click "Order" on any shoe card to place a demo order.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = orders
      .map(
        (ord) => `
        <tr>
          <td><strong>${StepUpApp.escapeHtml(ord.id)}</strong></td>
          <td>
            <strong>${StepUpApp.escapeHtml(ord.customerName)}</strong>
            <div style="font-size: 0.78rem; color: var(--text-secondary);">
              ${StepUpApp.escapeHtml(ord.customerMobile)} &bull; ${StepUpApp.escapeHtml(ord.address)}
            </div>
          </td>
          <td>
            <strong>${StepUpApp.escapeHtml(ord.productName)}</strong>
            <div style="font-size: 0.78rem; color: var(--text-secondary);">
              ${StepUpApp.escapeHtml(ord.size)} &times; ${ord.qty}
            </div>
          </td>
          <td><strong>${StepUpApp.formatPrice(ord.total)}</strong></td>
          <td><span class="status-badge contacted">${StepUpApp.escapeHtml(ord.status || "Placed")}</span></td>
          <td>
            <button
              type="button"
              class="icon-action-btn delete js-delete-order"
              data-id="${StepUpApp.escapeHtml(ord.id)}"
              title="Delete order"
            >
              <i class="fa-solid fa-trash"></i>
            </button>
          </td>
        </tr>
      `
      )
      .join("");
  }

  function populateAddProductCategories() {
    const select = document.getElementById("prod-category");
    if (!select) return;

    select.innerHTML = STEPUP_CONFIG.serviceColumns
      .map(
        (col) => `
        <optgroup label="${StepUpApp.escapeHtml(col.columnTitle)}">
          ${col.items
            .map(
              (item) =>
                `<option value="${StepUpApp.escapeHtml(item.id)}">${StepUpApp.escapeHtml(item.title)}</option>`
            )
            .join("")}
        </optgroup>
      `
      )
      .join("");
  }

  function initTabs() {
    const tabBtns = document.querySelectorAll(".dashboard-tab-btn");
    const panels = document.querySelectorAll(".dashboard-panel");

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
        panels.forEach((p) => p.classList.toggle("active", p.id === target));
      });
    });
  }

  function initAddProductForm() {
    const form = document.getElementById("admin-add-product-form");
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = document.getElementById("prod-name").value.trim();
      const categorySlug = document.getElementById("prod-category").value;
      const price = parseFloat(document.getElementById("prod-price").value);
      const imageChoice = document.getElementById("prod-image").value;
      const badge = document.getElementById("prod-badge").value.trim() || "New";
      const shortDesc = document.getElementById("prod-desc").value.trim();
      const featured = document.getElementById("prod-featured").checked;

      if (name.length < 2 || Number.isNaN(price) || price <= 0 || shortDesc.length < 8) {
        StepUpApp.showToast("Please complete all product fields with valid values.", "error");
        return;
      }

      const meta = getCategoryMeta(categorySlug);
      const products = StepUpApp.getProducts();

      products.unshift({
        id: `prod-${Date.now()}`,
        name,
        category: meta.title,
        categorySlug: meta.slug,
        columnGroup: meta.group,
        price,
        image: imageChoice || meta.defaultImage,
        badge,
        featured,
        shortDesc,
        details: shortDesc,
        sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
        colors: ["Black / Signature Orange"],
      });

      StepUpApp.saveProducts(products);
      form.reset();
      updateKpis();
      renderProductsTable();
      StepUpApp.showToast(`"${name}" added to demo catalog!`, "success");

      // Switch to View Products tab
      document.querySelector('[data-tab="panel-view-products"]')?.click();
    });
  }

  function initDashboardActions() {
    // Delete product
    document.getElementById("admin-products-tbody")?.addEventListener("click", (event) => {
      const btn = event.target.closest(".js-delete-product");
      if (!btn) return;
      const id = btn.dataset.id;
      const updated = StepUpApp.getProducts().filter((p) => p.id !== id);
      StepUpApp.saveProducts(updated);
      updateKpis();
      renderProductsTable();
      StepUpApp.showToast("Product removed from demo storage.", "info");
    });

    // Reset default demo products
    document.getElementById("reset-demo-products-btn")?.addEventListener("click", () => {
      StepUpApp.saveProducts(STEPUP_CONFIG.defaultProducts);
      updateKpis();
      renderProductsTable();
      StepUpApp.showToast("Default STEPUP SHOES catalog restored.", "success");
    });

    // Update enquiry status
    document.getElementById("admin-enquiries-tbody")?.addEventListener("change", (event) => {
      const select = event.target.closest(".js-enquiry-status");
      if (!select) return;
      const id = select.dataset.id;
      const enquiries = StepUpApp.getEnquiries().map((enq) =>
        enq.id === id ? { ...enq, status: select.value } : enq
      );
      StepUpApp.saveEnquiries(enquiries);
      StepUpApp.showToast(`Enquiry status updated to ${select.value}.`, "success");
    });

    // Delete enquiry
    document.getElementById("admin-enquiries-tbody")?.addEventListener("click", (event) => {
      const btn = event.target.closest(".js-delete-enquiry");
      if (!btn) return;
      const id = btn.dataset.id;
      const updated = StepUpApp.getEnquiries().filter((e) => e.id !== id);
      StepUpApp.saveEnquiries(updated);
      updateKpis();
      renderEnquiriesTable();
      StepUpApp.showToast("Enquiry deleted from demo storage.", "info");
    });

    // Delete order
    document.getElementById("admin-orders-tbody")?.addEventListener("click", (event) => {
      const btn = event.target.closest(".js-delete-order");
      if (!btn) return;
      const id = btn.dataset.id;
      const updated = StepUpApp.getOrders().filter((o) => o.id !== id);
      StepUpApp.saveOrders(updated);
      updateKpis();
      renderOrdersTable();
      StepUpApp.showToast("Order removed from demo storage.", "info");
    });

    // Admin Logout
    document.getElementById("admin-logout-btn")?.addEventListener("click", () => {
      localStorage.removeItem(STEPUP_CONFIG.storageKeys.adminSession);
      StepUpApp.showToast("Logged out of Admin Dashboard.", "info");
      setTimeout(() => {
        window.location.href = "admin-login.html";
      }, 450);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("admin-dashboard-root")) return;

    const session = requireAdminSession();
    if (!session) return;

    const greeting = document.getElementById("admin-greeting");
    if (greeting) {
      greeting.textContent = `Signed in as ${session.displayName} (${session.username})`;
    }

    populateAddProductCategories();
    updateKpis();
    renderProductsTable();
    renderOrdersTable();
    renderEnquiriesTable();
    initTabs();
    initAddProductForm();
    initDashboardActions();
  });
})();
