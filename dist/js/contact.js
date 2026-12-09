/**
 * STEPUP SHOES - Contact Us Form Validation & WhatsApp Click-to-Chat Integration
 */

(() => {
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MOBILE_REGEX = /^\d{10,15}$/;

  function setError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) input.classList.toggle("is-invalid", Boolean(message));
    if (err) err.textContent = message || "";
  }

  function populateShoeCategorySelect() {
    const select = document.getElementById("contact-category");
    if (!select) return;

    const options = STEPUP_CONFIG.serviceColumns
      .map(
        (col) => `
        <optgroup label="${StepUpApp.escapeHtml(col.columnTitle)}">
          ${col.items
            .map(
              (item) =>
                `<option value="${StepUpApp.escapeHtml(item.title)}">${StepUpApp.escapeHtml(item.title)}</option>`
            )
            .join("")}
        </optgroup>
      `
      )
      .join("");

    const supportGroup = `
      <optgroup label="Problems &amp; General Questions">
        <option value="Order Problem / Issue">Order Problem / Issue</option>
        <option value="General Question">General Question</option>
        <option value="Sizing &amp; Fit Question">Sizing &amp; Fit Question</option>
        <option value="Return / Exchange Problem">Return / Exchange Problem</option>
      </optgroup>
    `;

    select.innerHTML = `<option value="">-- Select Shoe Category or Issue --</option>${options}${supportGroup}`;
  }

  function applyPrefills() {
    const params = new URLSearchParams(window.location.search);
    const categoryParam = params.get("category");
    const productParam = params.get("product");
    const categorySelect = document.getElementById("contact-category");
    const enquiryInput = document.getElementById("contact-enquiry");

    if (categoryParam && categorySelect) {
      const match = Array.from(categorySelect.options).find(
        (opt) => opt.value.toLowerCase() === categoryParam.toLowerCase()
      );
      if (match) categorySelect.value = match.value;
    }

    if (productParam && enquiryInput && !enquiryInput.value) {
      enquiryInput.value = `Hi team, I would like more details about "${productParam}" (sizes, availability, and delivery).`;
    }

    // Convenience autofill if a demo user is logged in
    const activeUser = StepUpApp.getCurrentUser();
    if (activeUser) {
      const nameEl = document.getElementById("contact-name");
      const mobileEl = document.getElementById("contact-mobile");
      const emailEl = document.getElementById("contact-email");
      if (nameEl && !nameEl.value) nameEl.value = activeUser.fullName || "";
      if (mobileEl && !mobileEl.value) mobileEl.value = activeUser.mobile || "";
      if (emailEl && !emailEl.value) emailEl.value = activeUser.email || "";
    }
  }

  function initContactPage() {
    const form = document.getElementById("contact-enquiry-form");
    if (!form) return;

    populateShoeCategorySelect();
    applyPrefills();

    const waDisplay = document.getElementById("configured-whatsapp-display");
    if (waDisplay) {
      waDisplay.textContent = `+${STEPUP_CONFIG.ADMIN_WHATSAPP_NUMBER}`;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = document.getElementById("contact-name").value.trim();
      const mobileRaw = document.getElementById("contact-mobile").value.trim();
      const mobileDigits = mobileRaw.replace(/[\s\-()+]/g, "");
      const email = document.getElementById("contact-email").value.trim();
      const category = document.getElementById("contact-category").value;
      const enquiry = document.getElementById("contact-enquiry").value.trim();

      let valid = true;

      if (name.length < 2) {
        setError("contact-name", "err-contact-name", "Please enter your full name.");
        valid = false;
      } else {
        setError("contact-name", "err-contact-name", "");
      }

      if (!MOBILE_REGEX.test(mobileDigits)) {
        setError(
          "contact-mobile",
          "err-contact-mobile",
          "Please enter a valid registered mobile number (10 to 15 digits)."
        );
        valid = false;
      } else {
        setError("contact-mobile", "err-contact-mobile", "");
      }

      if (!EMAIL_REGEX.test(email)) {
        setError("contact-email", "err-contact-email", "Please enter a valid email address.");
        valid = false;
      } else {
        setError("contact-email", "err-contact-email", "");
      }

      if (!category) {
        setError("contact-category", "err-contact-category", "Please select a shoe category.");
        valid = false;
      } else {
        setError("contact-category", "err-contact-category", "");
      }

      if (enquiry.length < 8) {
        setError(
          "contact-enquiry",
          "err-contact-enquiry",
          "Please enter your enquiry message (at least 8 characters)."
        );
        valid = false;
      } else {
        setError("contact-enquiry", "err-contact-enquiry", "");
      }

      if (!valid) {
        StepUpApp.showToast("Please fix the highlighted form errors.", "error");
        return;
      }

      // 1. Save enquiry to localStorage for Admin Dashboard demo visibility
      const enquiries = StepUpApp.getEnquiries();
      enquiries.unshift({
        id: `enq-${Date.now()}`,
        name,
        mobile: mobileRaw,
        email,
        category,
        message: enquiry,
        status: "Pending",
        createdAt: new Date().toISOString(),
      });
      StepUpApp.saveEnquiries(enquiries);

      // 2. Prepare exact WhatsApp click-to-chat message (destination is business number)
      const mobile = mobileRaw;
      const ADMIN_WHATSAPP_NUMBER = STEPUP_CONFIG.ADMIN_WHATSAPP_NUMBER;

      const message = `Hello STEPUP SHOES,

Name: ${name}
Mobile: ${mobile}
Email: ${email}
Category: ${category}
Enquiry: ${enquiry}`;

      const whatsappURL = `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      // 3. Display prepared message preview & fallback button
      const previewCard = document.getElementById("whatsapp-preview-card");
      const previewText = document.getElementById("whatsapp-preview-text");
      const previewLink = document.getElementById("whatsapp-direct-link");

      if (previewText) previewText.textContent = message;
      if (previewLink) previewLink.href = whatsappURL;
      if (previewCard) previewCard.classList.add("show");

      StepUpApp.showToast("Enquiry saved! Opening WhatsApp chat...", "success");

      // 4. Open WhatsApp in a new tab so the visitor can review and press Send
      window.open(whatsappURL, "_blank", "noopener,noreferrer");
    });
  }

  document.addEventListener("DOMContentLoaded", initContactPage);
})();
