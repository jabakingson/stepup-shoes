/**
 * STEPUP SHOES - Frontend Demo Authentication (User Login, Register & Admin Login)
 * NOTE: Uses browser localStorage strictly for static frontend demonstration.
 * Real production authentication requires a secure backend and password hashing.
 */

(() => {
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MOBILE_REGEX = /^\d{10,15}$/;

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) input.classList.toggle("is-invalid", Boolean(message));
    if (errorEl) errorEl.textContent = message || "";
  }

  function showFormFeedback(elId, message, type) {
    const box = document.getElementById(elId);
    if (!box) return;
    box.className = `form-feedback show ${type}`;
    box.textContent = message;
  }

  function normalizeMobile(raw) {
    return String(raw || "").replace(/[\s\-()+]/g, "");
  }

  /* ------------------------------------------------------------------------
     UNIFIED LOGIN PORTAL ROLE TABS (User Login | Admin Login)
     ------------------------------------------------------------------------ */
  function initRoleTabs() {
    const roleTabs = document.querySelectorAll(".login-role-tab");
    const rolePanels = document.querySelectorAll(".login-role-panel");
    if (!roleTabs.length) return;

    const params = new URLSearchParams(window.location.search);
    const initialRole = params.get("role");

    function activateTab(panelId) {
      roleTabs.forEach((btn) =>
        btn.classList.toggle("active", btn.dataset.roleTab === panelId)
      );
      rolePanels.forEach((panel) =>
        panel.classList.toggle("active", panel.id === panelId)
      );
    }

    roleTabs.forEach((tab) => {
      tab.addEventListener("click", () => activateTab(tab.dataset.roleTab));
    });

    if (initialRole === "admin") {
      activateTab("role-admin-panel");
    }
  }

  /* ------------------------------------------------------------------------
     USER REGISTRATION
     ------------------------------------------------------------------------ */
  function initRegisterForm() {
    const form = document.getElementById("user-register-form");
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const fullName = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim().toLowerCase();
      const mobile = normalizeMobile(document.getElementById("reg-mobile").value);
      const password = document.getElementById("reg-password").value;
      const confirmPassword = document.getElementById("reg-confirm-password").value;

      let valid = true;

      if (fullName.length < 2) {
        setFieldError("reg-name", "err-reg-name", "Please enter your full name (at least 2 characters).");
        valid = false;
      } else {
        setFieldError("reg-name", "err-reg-name", "");
      }

      if (!EMAIL_REGEX.test(email)) {
        setFieldError("reg-email", "err-reg-email", "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError("reg-email", "err-reg-email", "");
      }

      if (!MOBILE_REGEX.test(mobile)) {
        setFieldError("reg-mobile", "err-reg-mobile", "Enter a valid mobile number (10 to 15 digits).");
        valid = false;
      } else {
        setFieldError("reg-mobile", "err-reg-mobile", "");
      }

      if (password.length < 6) {
        setFieldError("reg-password", "err-reg-password", "Password must be at least 6 characters.");
        valid = false;
      } else {
        setFieldError("reg-password", "err-reg-password", "");
      }

      if (confirmPassword !== password || !confirmPassword) {
        setFieldError("reg-confirm-password", "err-reg-confirm-password", "Passwords do not match.");
        valid = false;
      } else {
        setFieldError("reg-confirm-password", "err-reg-confirm-password", "");
      }

      if (!valid) return;

      const users = StepUpApp.getUsers();
      const duplicate = users.find((u) => u.email === email || u.mobile === mobile);
      if (duplicate) {
        showFormFeedback(
          "register-feedback",
          "An account with this email or mobile number already exists in this browser.",
          "error"
        );
        return;
      }

      const newUser = {
        id: `usr-${Date.now()}`,
        fullName,
        email,
        mobile,
        password, // Demo only — never store plaintext passwords in production
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      StepUpApp.saveUsers(users);
      StepUpApp.writeStorage(STEPUP_CONFIG.storageKeys.currentUser, {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        mobile: newUser.mobile,
      });

      showFormFeedback(
        "register-feedback",
        "Demo account created! Redirecting you to the Login page...",
        "success"
      );
      StepUpApp.showToast("Registration successful (demo mode)!", "success");

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1100);
    });
  }

  /* ------------------------------------------------------------------------
     USER LOGIN (Mobile Number + Any Non-Empty Password) & FORGOT PASSWORD
     ------------------------------------------------------------------------ */
  function renderLoggedInUserCard() {
    const activeUser = StepUpApp.getCurrentUser();
    const formContainer = document.getElementById("user-login-form-wrap");
    const sessionContainer = document.getElementById("user-session-wrap");
    if (!formContainer || !sessionContainer) return;

    if (!activeUser) {
      formContainer.style.display = "block";
      sessionContainer.style.display = "none";
      return;
    }

    formContainer.style.display = "none";
    sessionContainer.style.display = "block";
    const emailPart = activeUser.email
      ? `Email: ${StepUpApp.escapeHtml(activeUser.email)} &bull; `
      : "";

    sessionContainer.innerHTML = `
      <div class="demo-notice" style="margin-bottom: 20px;">
        <i class="fa-solid fa-circle-check"></i>
        <div>
          <strong>Signed in (Demo Session):</strong> Welcome, <strong>${StepUpApp.escapeHtml(activeUser.fullName)}</strong>!
          <div style="margin-top: 4px; color: var(--text-secondary);">
            ${emailPart}Mobile: ${StepUpApp.escapeHtml(activeUser.mobile)}
          </div>
        </div>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 12px;">
        <a href="products.html" class="btn btn-primary">Browse &amp; Order Shoes</a>
        <a href="contact.html" class="btn btn-outline-dark">Ask Question / WhatsApp</a>
        <button type="button" class="btn btn-dark" id="user-logout-btn">
          <i class="fa-solid fa-right-from-bracket"></i> Sign Out
        </button>
      </div>
    `;

    const logoutBtn = document.getElementById("user-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        localStorage.removeItem(STEPUP_CONFIG.storageKeys.currentUser);
        StepUpApp.showToast("Signed out from demo user account.", "info");
        window.location.reload();
      });
    }
  }

  function initUserLoginForm() {
    const form = document.getElementById("user-login-form");
    if (!form) return;

    renderLoggedInUserCard();

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const mobileRaw = document.getElementById("login-identifier").value.trim();
      const mobileDigits = normalizeMobile(mobileRaw);
      const password = document.getElementById("login-password").value;

      let valid = true;
      if (!MOBILE_REGEX.test(mobileDigits)) {
        setFieldError(
          "login-identifier",
          "err-login-identifier",
          "Enter a valid 10 to 15 digit mobile number."
        );
        valid = false;
      } else {
        setFieldError("login-identifier", "err-login-identifier", "");
      }

      if (!password || !password.trim()) {
        setFieldError("login-password", "err-login-password", "Please enter any password to sign in.");
        valid = false;
      } else {
        setFieldError("login-password", "err-login-password", "");
      }

      if (!valid) return;

      const users = StepUpApp.getUsers();
      let user = users.find((u) => u.mobile === mobileDigits);

      if (!user) {
        user = {
          id: `usr-${Date.now()}`,
          fullName: `Member ${mobileDigits.slice(-4)}`,
          email: "",
          mobile: mobileDigits,
          password, // Demo only
          createdAt: new Date().toISOString(),
        };
        users.push(user);
        StepUpApp.saveUsers(users);
      }

      StepUpApp.writeStorage(STEPUP_CONFIG.storageKeys.currentUser, {
        id: user.id,
        fullName: user.fullName,
        email: user.email || "",
        mobile: user.mobile,
      });

      showFormFeedback(
        "login-feedback",
        "Login successful! Redirecting to the home page...",
        "success"
      );
      StepUpApp.showToast(`Signed in with ${user.mobile}!`, "success");
      setTimeout(() => {
        window.location.href = StepUpApp.resolvePath("index.html");
      }, 600);
    });

    // Forgot Password Demo UI
    const forgotBtn = document.getElementById("forgot-password-btn");
    const forgotBox = document.getElementById("forgot-password-box");
    const forgotSubmit = document.getElementById("forgot-reset-submit");
    if (forgotBtn && forgotBox) {
      forgotBtn.addEventListener("click", () => {
        const isVisible = forgotBox.style.display === "block";
        forgotBox.style.display = isVisible ? "none" : "block";
      });
    }
    if (forgotSubmit) {
      forgotSubmit.addEventListener("click", () => {
        const resetEmail = document.getElementById("forgot-email").value.trim().toLowerCase();
        if (!EMAIL_REGEX.test(resetEmail)) {
          StepUpApp.showToast("Enter a valid email address for password reset demo.", "error");
          return;
        }
        StepUpApp.showToast(
          "Demo notice: Password reset emails require a backend mail service.",
          "info"
        );
      });
    }
  }

  /* ------------------------------------------------------------------------
     ADMIN LOGIN
     ------------------------------------------------------------------------ */
  function initAdminLoginForm() {
    const form = document.getElementById("admin-login-form");
    if (!form) return;

    const existingSession = StepUpApp.getAdminSession();
    const activeBox = document.getElementById("admin-active-session-box");
    const isUnifiedLoginPage = Boolean(document.getElementById("role-admin-panel"));

    if (existingSession) {
      if (!isUnifiedLoginPage) {
        window.location.href = "admin-dashboard.html";
        return;
      }

      if (activeBox) {
        activeBox.style.display = "block";
        activeBox.innerHTML = `
          <div class="demo-notice" style="margin-bottom: 14px;">
            <i class="fa-solid fa-circle-check"></i>
            <div>
              <strong>Admin Session Active:</strong> Signed in as <strong>${StepUpApp.escapeHtml(existingSession.displayName)}</strong>.
            </div>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <a href="admin-dashboard.html" class="btn btn-primary btn-sm">
              <i class="fa-solid fa-gauge-high"></i> Open Admin Dashboard
            </a>
            <button type="button" id="admin-quick-logout-btn" class="btn btn-dark btn-sm">
              Sign Out Admin
            </button>
          </div>
        `;
        form.style.display = "none";
        document.getElementById("admin-quick-logout-btn")?.addEventListener("click", () => {
          localStorage.removeItem(STEPUP_CONFIG.storageKeys.adminSession);
          window.location.reload();
        });
        return;
      }
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const username = document.getElementById("admin-username").value.trim();
      const password = document.getElementById("admin-password").value;

      let valid = true;
      if (!username) {
        setFieldError("admin-username", "err-admin-username", "Admin username is required.");
        valid = false;
      } else {
        setFieldError("admin-username", "err-admin-username", "");
      }

      if (!password) {
        setFieldError("admin-password", "err-admin-password", "Admin password is required.");
        valid = false;
      } else {
        setFieldError("admin-password", "err-admin-password", "");
      }

      if (!valid) return;

      const { demoAdmin, storageKeys } = STEPUP_CONFIG;
      if (username === demoAdmin.username && password === demoAdmin.password) {
        StepUpApp.writeStorage(storageKeys.adminSession, {
          username: demoAdmin.username,
          displayName: demoAdmin.displayName,
          loggedInAt: new Date().toISOString(),
        });
        showFormFeedback("admin-login-feedback", "Demo login verified! Opening Admin Dashboard...", "success");
        setTimeout(() => {
          window.location.href = "admin-dashboard.html";
        }, 600);
      } else {
        showFormFeedback(
          "admin-login-feedback",
          "Incorrect demo admin credentials. Check the demo credentials box on this page.",
          "error"
        );
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initRoleTabs();
    initRegisterForm();
    initUserLoginForm();
    initAdminLoginForm();
  });
})();
