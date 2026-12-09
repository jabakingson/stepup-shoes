# STEPUP SHOES — Responsive Static Footwear Website

A modern, responsive static website for **STEPUP SHOES** built with semantic **HTML5**, modular **CSS3**, and **Vanilla JavaScript** in a black, white, and vibrant orange (`#FF5A1F`) design system.

---

## Folder Structure

```text
stepup-shoes/
├── index.html
├── pages/
│   ├── about.html
│   ├── services.html
│   ├── contact.html
│   ├── user-login.html
│   ├── user-register.html
│   ├── admin-login.html
│   └── admin-dashboard.html
├── assets/
│   ├── images/
│   │   ├── logo.png
│   │   ├── hero-shoe.jpg
│   │   ├── about-craft.jpg
│   │   ├── sports-shoes.jpg
│   │   ├── running-shoes.jpg
│   │   ├── training-shoes.jpg
│   │   ├── casual-shoes.jpg
│   │   ├── sneakers.jpg
│   │   ├── walking-shoes.jpg
│   │   ├── formal-shoes.jpg
│   │   ├── leather-shoes.jpg
│   │   └── party-wear-shoes.jpg
│   └── icons/
│       └── favicon.svg
├── css/
│   ├── style.css
│   ├── navbar.css
│   ├── footer.css
│   ├── services.css
│   ├── forms.css
│   ├── dashboard.css
│   └── responsive.css
├── js/
│   ├── config.js
│   ├── main.js
│   ├── navbar.js
│   ├── services.js
│   ├── auth.js
│   ├── admin.js
│   └── contact.js
└── README.md
```

---

## Features Implemented

- **Sticky Responsive Navbar (`js/navbar.js`, `css/navbar.css`)**: Brand logo on the left, navigation links on the right, active link highlight, mobile hamburger drawer, and a **three-column Services Mega Dropdown** displaying all 9 shoe categories with images, descriptions, and `View Collection` links.
- **Home Page (`index.html`)**: Hero banner with headline *"STEP INTO YOUR STYLE"*, Shop Now / Explore Collection CTAs, value pillars, featured shoe products grid, and three-column collection showcase.
- **About Us (`pages/about.html`)**: Brand introduction, story, mission & vision cards, and quality/comfort showcase.
- **Services Page (`pages/services.html`, `js/services.js`)**: Three-column category directory, collection pillar filter tabs, category sub-pills, search input, three-column product grid, and interactive product details modal.
- **User Login & Registration (`pages/user-login.html`, `pages/user-register.html`, `js/auth.js`)**: Client-side form validation, `localStorage` demo user registry/session, and Forgot Password demo UI.
- **Admin Login & Dashboard (`pages/admin-login.html`, `pages/admin-dashboard.html`, `js/admin.js`)**: Demo admin authentication (`admin` / `stepup@2026`), KPI summary cards (Total Products, Total Enquiries, Categories, Demo Users), Add Product UI, View Products UI, and Manage Enquiries UI.
- **Contact Us & WhatsApp Integration (`pages/contact.html`, `js/contact.js`)**: Validates visitor details, saves enquiries to `localStorage` for Admin Dashboard preview, formats the enquiry message including the visitor's registered mobile number, and opens the configured Business WhatsApp click-to-chat URL (`https://wa.me/ADMIN_WHATSAPP_NUMBER?text=...`) in a new tab so the visitor can review and press Send.
- **Reusable Footer (`js/main.js`, `css/footer.css`)**: Brand summary, Quick Links, dedicated Services button, and YouTube, Facebook, and Instagram icons opening configured URLs in new tabs.

---

## Configuration (`js/config.js`)

Open `js/config.js` to customize:

1. **Business WhatsApp Number** (`ADMIN_WHATSAPP_NUMBER`):
   ```js
   ADMIN_WHATSAPP_NUMBER: "918760114592", // Country code + number without '+' or spaces
   ```
2. **Social Media URLs** (`socialLinks`):
   ```js
   socialLinks: {
     youtube: "https://www.youtube.com/@stepupshoes",
     facebook: "https://www.facebook.com/stepupshoes",
     instagram: "https://www.instagram.com/stepupshoes",
   },
   ```
3. **Demo Admin Credentials** (`demoAdmin`):
   - Default username: `admin`
   - Default password: `stepup@2026`

---

## How to Run Locally

### Option 1: Run with `npm run dev` (Recommended)
From the `stepup-shoes/` folder (or the workspace root):

```bash
npm run dev
```

Then visit `http://localhost:3000` in your browser.

### Option 2: Open Directly in Browser
Double-click `stepup-shoes/index.html` to open it in Chrome, Edge, or Firefox (all shared navbar/footer templates and relative paths work directly over `file://`).

### Option 3: Run with Python HTTP Server
From the `stepup-shoes/` folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

---

## Static Demo Limitations

- **Authentication**: User Login, User Registration, and Admin Login use browser `localStorage` strictly for frontend demonstration and are **not production-secure**. Real deployments require a backend API, password hashing, and server-managed sessions.
- **Data Storage**: Added products and submitted enquiries live in `localStorage` on the current browser and device only.
- **WhatsApp**: Messages are never sent automatically; the visitor reviews the pre-filled message in WhatsApp and clicks Send manually.
