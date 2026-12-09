/**
 * STEPUP SHOES - Central Application Configuration
 * -------------------------------------------------------------------------
 * Edit this file to configure:
 * 1. Business WhatsApp Number (for Contact Us enquiry click-to-chat)
 * 2. Official Social Media URLs (YouTube, Facebook, Instagram)
 * 3. Demo Admin Credentials (for frontend demonstration only)
 * 4. Default Shoe Categories & Product Catalog
 */

const STEPUP_CONFIG = {
  brand: {
    name: "STEPUP SHOES",
    tagline: "Step Into Your Style",
    description:
      "Crafting performance-driven athletic, everyday, and formal footwear engineered for all-day comfort, confidence, and timeless design.",
    email: "jabakingson17@gmail.com",
    phoneDisplay: "8760114592",
    phoneHref: "+918760114592",
    address: "42 Stride Avenue, Footwear Design District, Mumbai 400001",
    copyrightYear: new Date().getFullYear(),
  },

  /**
   * IMPORTANT: Configure the Business WhatsApp Number below.
   * Format: Country code + phone number WITHOUT '+' sign, spaces, or dashes.
   * Configured for 8760114592 (India +91 -> 918760114592).
   */
  ADMIN_WHATSAPP_NUMBER: "918760114592",

  /**
   * Configure official social media links shown in the Footer.
   * Clicking each icon opens the URL in a new browser tab.
   */
  socialLinks: {
    youtube: "https://www.youtube.com/@stepupshoes",
    facebook: "https://www.facebook.com/stepupshoes",
    instagram: "https://www.instagram.com/stepupshoes",
  },

  /**
   * Demo Admin Credentials (FRONTEND DEMONSTRATION ONLY).
   * Real admin authentication requires a secure backend server, hashed
   * passwords, and HTTP-only session tokens.
   */
  demoAdmin: {
    username: "admin",
    password: "stepup@2026",
    displayName: "Store Administrator",
  },

  /**
   * localStorage keys used across the static demo application.
   */
  storageKeys: {
    users: "stepup_demo_users",
    currentUser: "stepup_demo_current_user",
    adminSession: "stepup_demo_admin_session",
    products: "stepup_demo_products",
    enquiries: "stepup_demo_enquiries",
    orders: "stepup_demo_orders",
    cart: "stepup_demo_cart",
  },

  /**
   * Three-column Services Mega Dropdown structure (exact 3 columns x 3 categories).
   */
  serviceColumns: [
    {
      columnTitle: "Sports & Performance",
      columnSubtitle: "Engineered for speed, agility, and endurance",
      items: [
        {
          id: "sports-shoes",
          title: "Sports Shoes",
          shortDesc: "High-traction athletic footwear for court and multi-sport action.",
          image: "sports-shoes.jpg",
          anchor: "sports-shoes",
        },
        {
          id: "running-shoes",
          title: "Running Shoes",
          shortDesc: "Featherlight nitrogen-foam cushioning built for daily miles.",
          image: "running-shoes.jpg",
          anchor: "running-shoes",
        },
        {
          id: "training-shoes",
          title: "Training Shoes",
          shortDesc: "Locked-in heel stability and flat grip for heavy gym sessions.",
          image: "training-shoes.jpg",
          anchor: "training-shoes",
        },
      ],
    },
    {
      columnTitle: "Everyday Wear",
      columnSubtitle: "Effortless street style and breathable comfort",
      items: [
        {
          id: "casual-shoes",
          title: "Casual Shoes",
          shortDesc: "Refined suede and leather silhouettes for relaxed daily wear.",
          image: "casual-shoes.jpg",
          anchor: "casual-shoes",
        },
        {
          id: "sneakers",
          title: "Sneakers",
          shortDesc: "Bold low-top street icons crafted with premium contrast trims.",
          image: "sneakers.jpg",
          anchor: "sneakers",
        },
        {
          id: "walking-shoes",
          title: "Walking Shoes",
          shortDesc: "Ergonomic knit uppers and rocker soles for effortless strides.",
          image: "walking-shoes.jpg",
          anchor: "walking-shoes",
        },
      ],
    },
    {
      columnTitle: "Formal & Occasion",
      columnSubtitle: "Sharp tailoring and timeless artisanal leather",
      items: [
        {
          id: "formal-shoes",
          title: "Formal Shoes",
          shortDesc: "Sleek cap-toe Oxfords designed for boardrooms and milestones.",
          image: "formal-shoes.jpg",
          anchor: "formal-shoes",
        },
        {
          id: "leather-shoes",
          title: "Leather Shoes",
          shortDesc: "Hand-burnished full-grain leather Derbys with cushioned insoles.",
          image: "leather-shoes.jpg",
          anchor: "leather-shoes",
        },
        {
          id: "party-wear-shoes",
          title: "Party Wear Shoes",
          shortDesc: "High-gloss monk straps and evening silhouettes that turn heads.",
          image: "party-wear-shoes.jpg",
          anchor: "party-wear-shoes",
        },
      ],
    },
  ],

  /**
   * Default product catalog seeded into localStorage on first visit.
   */
  defaultProducts: [
    {
      id: "prod-sports-01",
      name: "Apex Volt Pro",
      category: "Sports Shoes",
      categorySlug: "sports-shoes",
      columnGroup: "Sports & Performance",
      price: 2999,
      image: "sports-shoes.jpg",
      badge: "Bestseller",
      featured: true,
      shortDesc:
        "Responsive multi-directional court shoe with breathable engineered mesh and dynamic orange torsion plate.",
      details:
        "Built for explosive lateral cuts and high-tempo play. Features a dual-density EVA midsole, abrasion-resistant toe drag guard, and non-marking herringbone rubber outsole.",
      sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      colors: ["Obsidian Black / Volt Orange"],
    },
    {
      id: "prod-running-01",
      name: "AeroStride Nitro",
      category: "Running Shoes",
      categorySlug: "running-shoes",
      columnGroup: "Sports & Performance",
      price: 3499,
      image: "running-shoes.jpg",
      badge: "New Drop",
      featured: true,
      shortDesc:
        "Ultra-lightweight marathon runner with high-rebound foam stack and seamless airflow knit upper.",
      details:
        "Engineered for road runners chasing personal bests. The curved forefoot rocker propels smooth heel-to-toe transitions while keeping impact stress minimal.",
      sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      colors: ["Glacier White / Blaze Orange"],
    },
    {
      id: "prod-training-01",
      name: "TitanLift Core X",
      category: "Training Shoes",
      categorySlug: "training-shoes",
      columnGroup: "Sports & Performance",
      price: 2799,
      image: "training-shoes.jpg",
      badge: "Gym Ready",
      featured: false,
      shortDesc:
        "Stable flat-heel cross-trainer featuring reinforced midfoot lockdown and high-grip rope-wrap outsole.",
      details:
        "Designed to transition seamlessly from heavy barbell squats to HIIT sled pushes. A wide forefoot platform maximizes ground contact and balance.",
      sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      colors: ["Charcoal Slate / Ember Orange"],
    },
    {
      id: "prod-casual-01",
      name: "Metro Suede Low",
      category: "Casual Shoes",
      categorySlug: "casual-shoes",
      columnGroup: "Everyday Wear",
      price: 2299,
      image: "casual-shoes.jpg",
      badge: "Everyday",
      featured: true,
      shortDesc:
        "Minimalist off-white suede and matte leather everyday silhouette finished with memory-foam footbed.",
      details:
        "Pairs effortlessly with tailored chinos or weekend denim. Water-repellent suede panels meet a vulcanized cupsole for quiet, cushioned city miles.",
      sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
      colors: ["Warm Chalk / Jet Black"],
    },
    {
      id: "prod-sneakers-01",
      name: "Urban Pulse 88",
      category: "Sneakers",
      categorySlug: "sneakers",
      columnGroup: "Everyday Wear",
      price: 3199,
      image: "sneakers.jpg",
      badge: "Limited",
      featured: true,
      shortDesc:
        "Signature low-top street sneaker in crisp full-grain leather with bold black and orange contrast accents.",
      details:
        "Inspired by classic court heritage and modern Tokyo streetwear. Padded collar lining and perforated vamp deliver all-day breathability.",
      sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      colors: ["Pure White / Black / Orange"],
    },
    {
      id: "prod-walking-01",
      name: "CloudStep Glide",
      category: "Walking Shoes",
      categorySlug: "walking-shoes",
      columnGroup: "Everyday Wear",
      price: 1999,
      image: "walking-shoes.jpg",
      badge: "Comfort+",
      featured: false,
      shortDesc:
        "Ergonomic stretch-knit walker with anatomical arch cradle and shock-absorbing heel geometry.",
      details:
        "Created for 10,000+ step days and travel comfort. Slip-on adaptive collar hugs the ankle gently without pressure points.",
      sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      colors: ["Slate Grey / White / Orange"],
    },
    {
      id: "prod-formal-01",
      name: "Sovereign Oxford",
      category: "Formal Shoes",
      categorySlug: "formal-shoes",
      columnGroup: "Formal & Occasion",
      price: 3999,
      image: "formal-shoes.jpg",
      badge: "Executive",
      featured: true,
      shortDesc:
        "Sharp closed-lace black Oxford crafted from mirror-shine calfskin with hidden orthotic comfort.",
      details:
        "Tailored for executive meetings and black-tie receptions. Blake-stitched sole construction gives lightweight flexibility right out of the box.",
      sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      colors: ["Midnight Black"],
    },
    {
      id: "prod-leather-01",
      name: "Artisan Heritage Derby",
      category: "Leather Shoes",
      categorySlug: "leather-shoes",
      columnGroup: "Formal & Occasion",
      price: 3699,
      image: "leather-shoes.jpg",
      badge: "Handcrafted",
      featured: false,
      shortDesc:
        "Rich hand-burnished full-grain leather Derby featuring storm-welt detailing and supple leather lining.",
      details:
        "Each pair is hand-finished for depth of patina and paired with a cushioned latex heel pad so classic craftsmanship never feels stiff.",
      sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      colors: ["Espresso Burnished Brown"],
    },
    {
      id: "prod-party-01",
      name: "Noir Velvet Monk",
      category: "Party Wear Shoes",
      categorySlug: "party-wear-shoes",
      columnGroup: "Formal & Occasion",
      price: 4299,
      image: "party-wear-shoes.jpg",
      badge: "Occasion",
      featured: true,
      shortDesc:
        "Statement single-monk patent evening shoe accented with a brushed gunmetal buckle and sleek chisel toe.",
      details:
        "Engineered to command evening events, weddings, and gala nights with effortless slip-on poise and cushioned forefoot support.",
      sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      colors: ["Patent Noir / Gunmetal"],
    },
  ],

  /**
   * Default demo enquiries seeded into localStorage for Admin Dashboard demo.
   */
  defaultEnquiries: [
    {
      id: "enq-1001",
      name: "Aarav Mehta",
      mobile: "9820112233",
      email: "aarav.mehta@example.com",
      category: "Running Shoes",
      message: "Looking for UK 9 sizing availability in AeroStride Nitro.",
      status: "Pending",
      createdAt: "2026-12-01T09:30:00Z",
    },
    {
      id: "enq-1002",
      name: "Priya Nair",
      mobile: "9845098765",
      email: "priya.nair@example.com",
      category: "Sneakers",
      message: "Do you offer bulk corporate gifting orders for Urban Pulse 88?",
      status: "Reviewed",
      createdAt: "2026-12-02T14:15:00Z",
    },
    {
      id: "enq-1003",
      name: "Rohan Kapoor",
      mobile: "9910445566",
      email: "rohan.k@example.com",
      category: "Formal Shoes",
      message: "Need advice on leather care for Sovereign Oxford before wedding season.",
      status: "Contacted",
      createdAt: "2026-12-02T18:45:00Z",
    },
  ],
};
