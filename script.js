/* ==========================================================================
   SAFFRON & EMBER — INTERACTIVE FRONT-END LOGIC
   Vanilla JavaScript (ES6+) • localStorage Persistence • Zero Frameworks
   ========================================================================== */

(() => {
  "use strict";

  // ------------------------------------------------------------------------
  // 1. CONSTANTS & STORAGE KEYS
  // ------------------------------------------------------------------------
  const STORAGE_KEYS = {
    CART: "saffron_cart_v1",
    WISHLIST: "saffron_wishlist_v1",
    ORDERS: "saffron_orders_v1",
    THEME: "saffron_theme_v1",
    COUPON: "saffron_coupon_v1",
  };

  const DELIVERY_FEE = 120;
  const FREE_DELIVERY_THRESHOLD = 1500;

  const ORDER_STAGES = [
    { label: "Order Placed", progress: 25, eta: "30 – 35 mins" },
    { label: "Preparing Food", progress: 50, eta: "18 – 24 mins" },
    { label: "Out for Delivery", progress: 75, eta: "8 – 12 mins" },
    { label: "Delivered", progress: 100, eta: "Delivered!" },
  ];

  const COUPONS = {
    SAFFRON15: { type: "percent", value: 15, minSubtotal: 800, desc: "15% off (min Rs. 800)" },
    MOMO100: { type: "flat", value: 100, minSubtotal: 600, desc: "Rs. 100 off (min Rs. 600)" },
    FREEDEL: { type: "delivery", value: 0, minSubtotal: 0, desc: "Free delivery" },
  };

  // ------------------------------------------------------------------------
  // 2. MENU DATASET (All 8 Required Categories + NPR Pricing)
  // ------------------------------------------------------------------------
  const MENU_ITEMS = [
    // PIZZA
    {
      id: "pizza-1",
      name: "Wood-Fired Pepperoni Pizza",
      category: "Pizza",
      price: 890,
      rating: 4.9,
      reviews: 312,
      badge: "Bestseller",
      featured: true,
      description: "48-hour sourdough crust topped with San Marzano tomato sauce, mozzarella, and crisp pepperoni.",
      image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "pizza-2",
      name: "Artisan Margherita Classica",
      category: "Pizza",
      price: 740,
      rating: 4.8,
      reviews: 198,
      badge: "Popular",
      featured: false,
      description: "Char-blistered crust with fresh buffalo mozzarella, sweet basil leaves, and extra-virgin olive oil.",
      image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80",
    },

    // BURGERS
    {
      id: "burger-1",
      name: "Ember Double Smash Burger",
      category: "Burgers",
      price: 620,
      rating: 4.9,
      reviews: 274,
      badge: "Bestseller",
      featured: true,
      description: "Double seared patties, aged cheddar, caramelized onions, smoky truffle aioli on toasted brioche.",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "burger-2",
      name: "Crispy Herb Chicken Burger",
      category: "Burgers",
      price: 540,
      rating: 4.7,
      reviews: 165,
      badge: "",
      featured: false,
      description: "Buttermilk-brined crispy chicken thigh, pickled slaw, and tangy chipotle mayo in a soft bun.",
      image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=900&q=80",
    },

    // MOMO
    {
      id: "momo-1",
      name: "Himalayan Chicken Jhol Momo",
      category: "Momo",
      price: 340,
      rating: 4.9,
      reviews: 520,
      badge: "Bestseller",
      featured: true,
      description: "10 juicy hand-pleated chicken dumplings bathed in warm spiced sesame-tomato jhol achar.",
      image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "momo-2",
      name: "Pan-Seared Kothey Veg Momo",
      category: "Momo",
      price: 290,
      rating: 4.7,
      reviews: 215,
      badge: "Popular",
      featured: false,
      description: "Golden-bottomed half-fried dumplings stuffed with spiced paneer, cabbage, ginger, and scallions.",
      image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=80",
    },

    // CHOWMEIN
    {
      id: "chowmein-1",
      name: "Wok-Tossed Chicken Chowmein",
      category: "Chowmein",
      price: 380,
      rating: 4.8,
      reviews: 240,
      badge: "Popular",
      featured: false,
      description: "High-flame wok noodles tossed with tender marinated chicken strips, crisp greens, and dark soy.",
      image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "chowmein-2",
      name: "Street-Style Veg Hakka Noodles",
      category: "Chowmein",
      price: 310,
      rating: 4.6,
      reviews: 142,
      badge: "",
      featured: false,
      description: "Springy noodles stir-fried with julienned peppers, roasted garlic, mushrooms, and chili oil.",
      image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80",
    },

    // BIRYANI
    {
      id: "biryani-1",
      name: "Royal Saffron Chicken Dum Biryani",
      category: "Biryani",
      price: 585,
      rating: 4.9,
      reviews: 410,
      badge: "Chef's Special",
      featured: false,
      description: "Slow-steamed basmati rice layered with saffron chicken, crispy shallots, cashews, and mint raita.",
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "biryani-2",
      name: "Hyderabadi Mutton Handi Biryani",
      category: "Biryani",
      price: 760,
      rating: 4.9,
      reviews: 289,
      badge: "Popular",
      featured: false,
      description: "Bone-in tender mutton braised with whole spices and aged basmati under a sealed dough crust.",
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=80",
    },

    // SNACKS
    {
      id: "snacks-1",
      name: "Honey-Chili Glazed Chicken Wings",
      category: "Snacks",
      price: 460,
      rating: 4.8,
      reviews: 194,
      badge: "Popular",
      featured: false,
      description: "6 double-crunch chicken wings tossed in toasted sesame, wild honey, and smoky Timur chili glaze.",
      image: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "snacks-2",
      name: "Crispy Peri-Peri Loaded Fries",
      category: "Snacks",
      price: 320,
      rating: 4.7,
      reviews: 176,
      badge: "",
      featured: false,
      description: "Hand-cut golden fries dusted in peri-peri spice with warm cheese sauce and jalapeños.",
      image: "https://images.unsplash.com/photo-1615485290836-4ebcebf44aaf?auto=format&fit=crop&w=900&q=80",
    },

    // DRINKS
    {
      id: "drinks-1",
      name: "Himalayan Mango Mint Lassi",
      category: "Drinks",
      price: 240,
      rating: 4.8,
      reviews: 162,
      badge: "Popular",
      featured: false,
      description: "Velvety yogurt blended with ripe Alphonso mango pulp, roasted cardamom, and crushed mint.",
      image: "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "drinks-2",
      name: "Iced Caramel Cold Brew",
      category: "Drinks",
      price: 260,
      rating: 4.7,
      reviews: 138,
      badge: "",
      featured: false,
      description: "18-hour slow-steeped Ilam Arabica cold brew poured over ice with salted caramel cream.",
      image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80",
    },

    // DESSERTS
    {
      id: "desserts-1",
      name: "Belgian Dark Chocolate Lava Cake",
      category: "Desserts",
      price: 390,
      rating: 4.9,
      reviews: 230,
      badge: "Bestseller",
      featured: false,
      description: "Warm molten chocolate cake with a gooey ganache center, dusted with cocoa and vanilla cream.",
      image: "https://images.unsplash.com/photo-1540337706094-da10342c93d8?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "desserts-2",
      name: "Roasted Pistachio & Berry Tart",
      category: "Desserts",
      price: 350,
      rating: 4.8,
      reviews: 118,
      badge: "",
      featured: false,
      description: "Crisp butter pastry filled with silky mascarpone mousse, Himalayan berries, and crushed pistachios.",
      image: "https://images.unsplash.com/photo-1771586609961-4f203e11c7c9?auto=format&fit=crop&w=900&q=80",
    },
  ];

  // ------------------------------------------------------------------------
  // 3. APPLICATION STATE
  // ------------------------------------------------------------------------
  const state = {
    cart: loadStorage(STORAGE_KEYS.CART, []),
    wishlist: loadStorage(STORAGE_KEYS.WISHLIST, []),
    orders: loadStorage(STORAGE_KEYS.ORDERS, null),
    coupon: loadStorage(STORAGE_KEYS.COUPON, null),
    theme: loadStorage(STORAGE_KEYS.THEME, "light"),
    activeCategory: "All",
    searchQuery: "",
    trackedOrderId: null,
  };

  // Pre-seed two realistic demo orders if user has none yet
  if (!Array.isArray(state.orders) || state.orders.length === 0) {
    state.orders = createSampleOrders();
    saveStorage(STORAGE_KEYS.ORDERS, state.orders);
  }
  state.trackedOrderId = state.orders[0]?.id || null;

  // ------------------------------------------------------------------------
  // 4. DOM REFERENCES
  // ------------------------------------------------------------------------
  const el = {
    preloader: document.getElementById("preloader"),
    navbar: document.getElementById("navbar"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    mobileDrawer: document.getElementById("mobileDrawer"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIcon: document.getElementById("themeIcon"),
    wishlistQuickBtn: document.getElementById("wishlistQuickBtn"),
    wishlistCount: document.getElementById("wishlistCount"),
    cartToggleBtn: document.getElementById("cartToggleBtn"),
    cartCount: document.getElementById("cartCount"),

    featuredGrid: document.getElementById("featuredGrid"),
    menuGrid: document.getElementById("menuGrid"),
    menuEmptyState: document.getElementById("menuEmptyState"),
    menuResultCount: document.getElementById("menuResultCount"),
    menuSearchInput: document.getElementById("menuSearchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    categoryFilters: document.getElementById("categoryFilters"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),

    cartBackdrop: document.getElementById("cartBackdrop"),
    cartDrawer: document.getElementById("cartDrawer"),
    closeCartBtn: document.getElementById("closeCartBtn"),
    cartItemsContainer: document.getElementById("cartItemsContainer"),
    cartItemCountLabel: document.getElementById("cartItemCountLabel"),
    cartSubtotal: document.getElementById("cartSubtotal"),
    discountRow: document.getElementById("discountRow"),
    activeCouponName: document.getElementById("activeCouponName"),
    cartDiscount: document.getElementById("cartDiscount"),
    cartDelivery: document.getElementById("cartDelivery"),
    cartTotal: document.getElementById("cartTotal"),
    cartCouponInput: document.getElementById("cartCouponInput"),
    applyCartCouponBtn: document.getElementById("applyCartCouponBtn"),
    couponFeedback: document.getElementById("couponFeedback"),
    proceedCheckoutBtn: document.getElementById("proceedCheckoutBtn"),
    clearCartBtn: document.getElementById("clearCartBtn"),

    checkoutModal: document.getElementById("checkoutModal"),
    checkoutFormView: document.getElementById("checkoutFormView"),
    orderConfirmationView: document.getElementById("orderConfirmationView"),
    checkoutForm: document.getElementById("checkoutForm"),
    custName: document.getElementById("custName"),
    custPhone: document.getElementById("custPhone"),
    custAddress: document.getElementById("custAddress"),
    custNotes: document.getElementById("custNotes"),
    errCustName: document.getElementById("errCustName"),
    errCustPhone: document.getElementById("errCustPhone"),
    errCustAddress: document.getElementById("errCustAddress"),
    onlinePaymentPlaceholder: document.getElementById("onlinePaymentPlaceholder"),
    checkoutItemsList: document.getElementById("checkoutItemsList"),
    chkSubtotal: document.getElementById("chkSubtotal"),
    chkDiscountRow: document.getElementById("chkDiscountRow"),
    chkDiscount: document.getElementById("chkDiscount"),
    chkDelivery: document.getElementById("chkDelivery"),
    chkTotal: document.getElementById("chkTotal"),
    checkoutSubmitTotal: document.getElementById("checkoutSubmitTotal"),

    confCustomerName: document.getElementById("confCustomerName"),
    confOrderNumber: document.getElementById("confOrderNumber"),
    confPayment: document.getElementById("confPayment"),
    confTotal: document.getElementById("confTotal"),
    trackPlacedOrderBtn: document.getElementById("trackPlacedOrderBtn"),

    trackingForm: document.getElementById("trackingForm"),
    trackingOrderInput: document.getElementById("trackingOrderInput"),
    recentOrderChips: document.getElementById("recentOrderChips"),
    trackOrderId: document.getElementById("trackOrderId"),
    trackCustomer: document.getElementById("trackCustomer"),
    trackEta: document.getElementById("trackEta"),
    trackTotal: document.getElementById("trackTotal"),
    trackProgressFill: document.getElementById("trackProgressFill"),
    trackStages: document.getElementById("trackStages"),
    advanceStageBtn: document.getElementById("advanceStageBtn"),
    trackItemsSummary: document.getElementById("trackItemsSummary"),

    adminModal: document.getElementById("adminModal"),
    adminToggleBtn: document.getElementById("adminToggleBtn"),
    mobileAdminBtn: document.getElementById("mobileAdminBtn"),
    openAdminFromContact: document.getElementById("openAdminFromContact"),
    footerAdminBtn: document.getElementById("footerAdminBtn"),
    footerCartBtn: document.getElementById("footerCartBtn"),
    adminTotalSales: document.getElementById("adminTotalSales"),
    adminTotalOrders: document.getElementById("adminTotalOrders"),
    adminActiveOrders: document.getElementById("adminActiveOrders"),
    adminDeliveredOrders: document.getElementById("adminDeliveredOrders"),
    adminOrdersContainer: document.getElementById("adminOrdersContainer"),
    resetDemoOrdersBtn: document.getElementById("resetDemoOrdersBtn"),

    newsletterForm: document.getElementById("newsletterForm"),
    newsletterEmail: document.getElementById("newsletterEmail"),
    newsletterFeedback: document.getElementById("newsletterFeedback"),
    whatsappOrderBtn: document.getElementById("whatsappOrderBtn"),
    floatingWhatsapp: document.getElementById("floatingWhatsapp"),
    backToTopBtn: document.getElementById("backToTopBtn"),
    toastContainer: document.getElementById("toastContainer"),
  };

  // ------------------------------------------------------------------------
  // 5. UTILITY HELPERS
  // ------------------------------------------------------------------------
  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  function formatNPR(amount) {
    return `Rs. ${Number(amount || 0).toLocaleString("en-NP")}`;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function createFallbackSVG(title) {
    const safeTitle = escapeHTML(title).slice(0, 26);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#241F1C"/>
          <stop offset="100%" stop-color="#E85D2A"/>
        </linearGradient>
      </defs>
      <rect width="600" height="400" fill="url(#g)"/>
      <circle cx="300" cy="170" r="64" fill="#F4B43A" opacity="0.25"/>
      <text x="300" y="185" text-anchor="middle" font-size="48" fill="#FBF7F0">🍽️</text>
      <text x="300" y="255" text-anchor="middle" font-family="Georgia,serif" font-size="24" font-weight="bold" fill="#FBF7F0">${safeTitle}</text>
      <text x="300" y="285" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#F4B43A">Saffron &amp; Ember Kitchen</text>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function attachImageFallback(imgElement, label) {
    imgElement.addEventListener("error", () => {
      if (imgElement.dataset.fallbackApplied) return;
      imgElement.dataset.fallbackApplied = "true";
      imgElement.src = createFallbackSVG(label || "Saffron & Ember");
    });
  }

  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 250);
    }, 3000);
  }

  function createSampleOrders() {
    const now = Date.now();
    return [
      {
        id: "SE-2026-1042",
        customerName: "Prakash Adhikari",
        phone: "9841002233",
        address: "Sanepa Chowk, Lalitpur",
        notes: "Extra jhol achar please",
        paymentMethod: "Cash on Delivery",
        items: [
          { id: "momo-1", name: "Himalayan Chicken Jhol Momo", price: 340, qty: 2 },
          { id: "pizza-1", name: "Wood-Fired Pepperoni Pizza", price: 890, qty: 1 },
        ],
        subtotal: 1570,
        discount: 0,
        deliveryFee: 0,
        total: 1570,
        stageIndex: 1, // Preparing Food
        createdAt: new Date(now - 14 * 60000).toISOString(),
      },
      {
        id: "SE-2026-1039",
        customerName: "Nisha Tamang",
        phone: "9808776655",
        address: "Lazimpat Road, Kathmandu",
        notes: "",
        paymentMethod: "Online Payment (Demo)",
        items: [
          { id: "biryani-1", name: "Royal Saffron Chicken Dum Biryani", price: 585, qty: 1 },
          { id: "drinks-1", name: "Himalayan Mango Mint Lassi", price: 240, qty: 1 },
        ],
        subtotal: 825,
        discount: 0,
        deliveryFee: 120,
        total: 945,
        stageIndex: 2, // Out for Delivery
        createdAt: new Date(now - 26 * 60000).toISOString(),
      },
    ];
  }

  // ------------------------------------------------------------------------
  // 6. THEME & PRELOADER
  // ------------------------------------------------------------------------
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    el.themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    saveStorage(STORAGE_KEYS.THEME, theme);
  }

  function hidePreloader() {
    setTimeout(() => {
      el.preloader.classList.add("fade-out");
    }, 350);
  }

  // ------------------------------------------------------------------------
  // 7. MENU & FEATURED RENDERING
  // ------------------------------------------------------------------------
  function createDishCardHTML(dish) {
    const isFav = state.wishlist.includes(dish.id);
    const badgeClass =
      dish.badge === "Bestseller"
        ? "badge-bestseller"
        : dish.badge === "Popular"
        ? "badge-popular"
        : "badge-special";

    const cartEntry = state.cart.find((c) => c.id === dish.id);
    const btnLabel = cartEntry ? `In Cart (${cartEntry.qty}) +` : "+ Add to Cart";

    return `
      <article class="food-card" data-dish-id="${dish.id}">
        <div class="food-media">
          <img src="${dish.image}" alt="${escapeHTML(dish.name)}" loading="lazy" />
          ${dish.badge ? `<span class="food-badge ${badgeClass}">${escapeHTML(dish.badge)}</span>` : ""}
          <button
            type="button"
            class="fav-btn ${isFav ? "active" : ""}"
            data-fav-id="${dish.id}"
            aria-label="Toggle Favorite for ${escapeHTML(dish.name)}"
            title="${isFav ? "Remove from Favorites" : "Save to Favorites"}"
          >
            ${isFav ? "♥" : "♡"}
          </button>
        </div>
        <div class="food-body">
          <div class="food-top-meta">
            <span class="food-cat-label">${escapeHTML(dish.category)}</span>
            <span class="food-rating"><span>★</span> ${dish.rating.toFixed(1)} (${dish.reviews})</span>
          </div>
          <h3 class="food-title">${escapeHTML(dish.name)}</h3>
          <p class="food-desc">${escapeHTML(dish.description)}</p>
          <div class="food-footer">
            <span class="food-price">${formatNPR(dish.price)}</span>
            <button
              type="button"
              class="add-cart-btn"
              data-add-id="${dish.id}"
            >
              ${btnLabel}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderFeaturedDishes() {
    const featured = MENU_ITEMS.filter((item) => item.featured);
    el.featuredGrid.innerHTML = featured.map(createDishCardHTML).join("");
    el.featuredGrid.querySelectorAll("img").forEach((img) => {
      attachImageFallback(img, img.alt);
    });
  }

  function getFilteredMenu() {
    const q = state.searchQuery.trim().toLowerCase();

    return MENU_ITEMS.filter((dish) => {
      const matchesCategory =
        state.activeCategory === "All"
          ? true
          : state.activeCategory === "Favorites"
          ? state.wishlist.includes(dish.id)
          : dish.category === state.activeCategory;

      const matchesSearch =
        !q ||
        dish.name.toLowerCase().includes(q) ||
        dish.description.toLowerCase().includes(q) ||
        dish.category.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }

  function renderMenu() {
    const list = getFilteredMenu();

    if (list.length === 0) {
      el.menuGrid.innerHTML = "";
      el.menuEmptyState.classList.remove("hidden");
      el.menuResultCount.textContent = "0 dishes match your filter";
      return;
    }

    el.menuEmptyState.classList.add("hidden");
    el.menuGrid.innerHTML = list.map(createDishCardHTML).join("");
    el.menuGrid.querySelectorAll("img").forEach((img) => {
      attachImageFallback(img, img.alt);
    });

    const catText =
      state.activeCategory === "All"
        ? "all categories"
        : state.activeCategory === "Favorites"
        ? "your favorites"
        : state.activeCategory;
    el.menuResultCount.textContent = `Showing ${list.length} ${list.length === 1 ? "dish" : "dishes"} in ${catText}`;
  }

  function setCategoryFilter(category) {
    state.activeCategory = category;
    el.categoryFilters.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.category === category);
    });
    renderMenu();
  }

  // ------------------------------------------------------------------------
  // 8. WISHLIST / FAVORITES
  // ------------------------------------------------------------------------
  function toggleWishlist(dishId) {
    const dish = MENU_ITEMS.find((d) => d.id === dishId);
    if (!dish) return;

    const exists = state.wishlist.includes(dishId);
    if (exists) {
      state.wishlist = state.wishlist.filter((id) => id !== dishId);
      showToast(`Removed ${dish.name} from favorites`);
    } else {
      state.wishlist.push(dishId);
      showToast(`Saved ${dish.name} to favorites ❤️`, "success");
    }

    saveStorage(STORAGE_KEYS.WISHLIST, state.wishlist);
    updateWishlistBadge();
    renderFeaturedDishes();
    renderMenu();
  }

  function updateWishlistBadge() {
    el.wishlistCount.textContent = state.wishlist.length;
  }

  // ------------------------------------------------------------------------
  // 9. CART & PRICING CALCULATIONS
  // ------------------------------------------------------------------------
  function calculateCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    let discount = 0;
    let delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

    if (state.coupon && COUPONS[state.coupon] && subtotal > 0) {
      const rule = COUPONS[state.coupon];
      if (subtotal >= rule.minSubtotal) {
        if (rule.type === "percent") {
          discount = Math.round((subtotal * rule.value) / 100);
        } else if (rule.type === "flat") {
          discount = Math.min(rule.value, subtotal);
        } else if (rule.type === "delivery") {
          delivery = 0;
        }
      }
    }

    const total = Math.max(0, subtotal - discount + delivery);
    return { subtotal, discount, delivery, total };
  }

  function addToCart(dishId) {
    const dish = MENU_ITEMS.find((d) => d.id === dishId);
    if (!dish) return;

    const existing = state.cart.find((item) => item.id === dishId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: dish.id,
        name: dish.name,
        price: dish.price,
        image: dish.image,
        qty: 1,
      });
    }

    persistAndSyncCart();
    showToast(`Added "${dish.name}" to cart`, "success");
  }

  function updateCartQty(dishId, delta) {
    const item = state.cart.find((c) => c.id === dishId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      state.cart = state.cart.filter((c) => c.id !== dishId);
    }

    persistAndSyncCart();
  }

  function removeFromCart(dishId) {
    state.cart = state.cart.filter((c) => c.id !== dishId);
    persistAndSyncCart();
  }

  function clearCart() {
    state.cart = [];
    state.coupon = null;
    saveStorage(STORAGE_KEYS.COUPON, null);
    el.cartCouponInput.value = "";
    el.couponFeedback.textContent = "";
    persistAndSyncCart();
  }

  function applyCouponCode(rawCode, openDrawerAfter = false) {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      el.couponFeedback.textContent = "Please enter a coupon code.";
      el.couponFeedback.style.color = "var(--danger)";
      return;
    }

    const rule = COUPONS[code];
    if (!rule) {
      el.couponFeedback.textContent = "Invalid coupon. Try SAFFRON15, MOMO100, or FREEDEL.";
      el.couponFeedback.style.color = "var(--danger)";
      showToast("Invalid coupon code", "error");
      return;
    }

    state.coupon = code;
    saveStorage(STORAGE_KEYS.COUPON, code);
    el.cartCouponInput.value = code;

    const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    if (subtotal > 0 && subtotal < rule.minSubtotal) {
      el.couponFeedback.textContent = `${code} saved — add ${formatNPR(rule.minSubtotal - subtotal)} more to activate.`;
      el.couponFeedback.style.color = "var(--gold-deep)";
    } else {
      el.couponFeedback.textContent = `Coupon ${code} applied (${rule.desc})`;
      el.couponFeedback.style.color = "var(--emerald)";
    }

    renderCart();
    showToast(`Coupon ${code} applied!`, "success");
    if (openDrawerAfter) openCartDrawer();
  }

  function persistAndSyncCart() {
    saveStorage(STORAGE_KEYS.CART, state.cart);
    renderCart();
    renderFeaturedDishes();
    renderMenu();
    syncWhatsAppLink();
  }

  function renderCart() {
    const totalCount = state.cart.reduce((sum, i) => sum + i.qty, 0);
    el.cartCount.textContent = totalCount;
    el.cartItemCountLabel.textContent = `${totalCount} ${totalCount === 1 ? "item" : "items"}`;

    if (state.cart.length === 0) {
      el.cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Explore our signature pizzas, momos, and biryani to start your order.</p>
        </div>
      `;
      el.proceedCheckoutBtn.disabled = true;
      el.proceedCheckoutBtn.style.opacity = "0.55";
    } else {
      el.proceedCheckoutBtn.disabled = false;
      el.proceedCheckoutBtn.style.opacity = "1";

      el.cartItemsContainer.innerHTML = state.cart
        .map(
          (item) => `
          <div class="cart-item" data-cart-id="${item.id}">
            <img src="${item.image}" alt="${escapeHTML(item.name)}" />
            <div>
              <div class="cart-item-title">${escapeHTML(item.name)}</div>
              <div class="cart-item-price">${formatNPR(item.price * item.qty)}</div>
              <div class="qty-controls">
                <button type="button" class="qty-btn" data-qty-action="dec" data-id="${item.id}" aria-label="Decrease quantity">-</button>
                <span>${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-action="inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
              </div>
            </div>
            <button type="button" class="remove-item-btn" data-remove-id="${item.id}" title="Remove item" aria-label="Remove item">🗑️</button>
          </div>
        `
        )
        .join("");

      el.cartItemsContainer.querySelectorAll("img").forEach((img) => {
        attachImageFallback(img, img.alt);
      });
    }

    const { subtotal, discount, delivery, total } = calculateCartTotals();
    el.cartSubtotal.textContent = formatNPR(subtotal);
    el.cartDelivery.textContent = delivery === 0 && subtotal > 0 ? "FREE" : formatNPR(delivery);
    el.cartTotal.textContent = formatNPR(total);

    if (discount > 0 && state.coupon) {
      el.discountRow.classList.remove("hidden");
      el.activeCouponName.textContent = state.coupon;
      el.cartDiscount.textContent = `- ${formatNPR(discount)}`;
    } else {
      el.discountRow.classList.add("hidden");
    }
  }

  function openCartDrawer() {
    el.cartBackdrop.classList.remove("hidden");
    el.cartDrawer.classList.add("open");
    el.cartDrawer.setAttribute("aria-hidden", "false");
  }

  function closeCartDrawer() {
    el.cartBackdrop.classList.add("hidden");
    el.cartDrawer.classList.remove("open");
    el.cartDrawer.setAttribute("aria-hidden", "true");
  }

  function syncWhatsAppLink() {
    const base = "https://wa.me/9779801234567?text=";
    let text = "Hello Saffron & Ember! I would like to place an order.";
    if (state.cart.length > 0) {
      const list = state.cart.map((i) => `${i.qty}x ${i.name} (${formatNPR(i.price * i.qty)})`).join(", ");
      const { total } = calculateCartTotals();
      text = `Hello Saffron & Ember! I'd like to order: ${list}. Total: ${formatNPR(total)}.`;
    }
    const href = base + encodeURIComponent(text);
    el.whatsappOrderBtn.href = href;
    el.floatingWhatsapp.href = href;
  }

  // ------------------------------------------------------------------------
  // 10. CHECKOUT & ORDER PLACEMENT
  // ------------------------------------------------------------------------
  function openCheckoutModal() {
    if (state.cart.length === 0) {
      showToast("Add at least one dish before checking out.", "error");
      return;
    }

    closeCartDrawer();
    el.checkoutFormView.classList.remove("hidden");
    el.orderConfirmationView.classList.add("hidden");
    clearCheckoutErrors();

    const { subtotal, discount, delivery, total } = calculateCartTotals();

    el.checkoutItemsList.innerHTML = state.cart
      .map(
        (item) => `
        <div class="chk-item">
          <span>${item.qty} × ${escapeHTML(item.name)}</span>
          <strong>${formatNPR(item.price * item.qty)}</strong>
        </div>
      `
      )
      .join("");

    el.chkSubtotal.textContent = formatNPR(subtotal);
    el.chkDelivery.textContent = delivery === 0 ? "FREE" : formatNPR(delivery);
    el.chkTotal.textContent = formatNPR(total);
    el.checkoutSubmitTotal.textContent = formatNPR(total);

    if (discount > 0) {
      el.chkDiscountRow.classList.remove("hidden");
      el.chkDiscount.textContent = `- ${formatNPR(discount)}`;
    } else {
      el.chkDiscountRow.classList.add("hidden");
    }

    openModal("checkoutModal");
  }

  function clearCheckoutErrors() {
    el.errCustName.textContent = "";
    el.errCustPhone.textContent = "";
    el.errCustAddress.textContent = "";
  }

  function validateCheckoutForm() {
    clearCheckoutErrors();
    let valid = true;

    const name = el.custName.value.trim();
    const phone = el.custPhone.value.trim();
    const address = el.custAddress.value.trim();

    if (name.length < 2) {
      el.errCustName.textContent = "Please enter your full name (at least 2 characters).";
      valid = false;
    }

    const digitsOnly = phone.replace(/[\s\-+()]/g, "");
    if (!/^\d{7,15}$/.test(digitsOnly)) {
      el.errCustPhone.textContent = "Please enter a valid 7–15 digit phone number (e.g., 9841234567).";
      valid = false;
    }

    if (address.length < 6) {
      el.errCustAddress.textContent = "Please provide a complete street/landmark delivery address.";
      valid = false;
    }

    return valid;
  }

  function generateOrderId() {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `SE-2026-${randomNum}`;
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    if (!validateCheckoutForm()) {
      showToast("Please fix the highlighted checkout fields.", "error");
      return;
    }

    const { subtotal, discount, delivery, total } = calculateCartTotals();
    const paymentMethod =
      el.checkoutForm.querySelector('input[name="paymentMethod"]:checked')?.value ||
      "Cash on Delivery";

    const newOrder = {
      id: generateOrderId(),
      customerName: el.custName.value.trim(),
      phone: el.custPhone.value.trim(),
      address: el.custAddress.value.trim(),
      notes: el.custNotes.value.trim(),
      paymentMethod,
      items: state.cart.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
      subtotal,
      discount,
      deliveryFee: delivery,
      total,
      stageIndex: 0, // Order Placed
      createdAt: new Date().toISOString(),
    };

    state.orders.unshift(newOrder);
    saveStorage(STORAGE_KEYS.ORDERS, state.orders);
    state.trackedOrderId = newOrder.id;

    // Show confirmation screen
    el.confCustomerName.textContent = newOrder.customerName;
    el.confOrderNumber.textContent = newOrder.id;
    el.confPayment.textContent = newOrder.paymentMethod;
    el.confTotal.textContent = formatNPR(newOrder.total);

    el.checkoutFormView.classList.add("hidden");
    el.orderConfirmationView.classList.remove("hidden");

    // Reset form & cart
    el.checkoutForm.reset();
    el.onlinePaymentPlaceholder.classList.add("hidden");
    clearCart();

    // Sync Tracker & Admin views
    renderTracking(newOrder.id);
    renderAdminDashboard();
    showToast(`Order ${newOrder.id} placed successfully!`, "success");
  }

  // ------------------------------------------------------------------------
  // 11. DELIVERY TRACKING
  // ------------------------------------------------------------------------
  function renderRecentOrderChips() {
    const chips = state.orders.slice(0, 4);
    if (chips.length === 0) {
      el.recentOrderChips.innerHTML = "";
      return;
    }

    el.recentOrderChips.innerHTML =
      `<span class="chip-label">Recent Orders:</span>` +
      chips
        .map(
          (o) => `
          <button
            type="button"
            class="order-chip ${o.id === state.trackedOrderId ? "active" : ""}"
            data-track-chip="${o.id}"
          >
            ${o.id}
          </button>
        `
        )
        .join("");
  }

  function renderTracking(orderId) {
    const order = state.orders.find((o) => o.id.toUpperCase() === String(orderId || "").toUpperCase()) || state.orders[0];

    renderRecentOrderChips();

    if (!order) {
      el.trackOrderId.textContent = "No Orders";
      el.trackCustomer.textContent = "Place an order to track";
      el.trackEta.textContent = "—";
      el.trackTotal.textContent = "—";
      el.trackProgressFill.style.width = "0%";
      el.trackItemsSummary.textContent = "";
      return;
    }

    state.trackedOrderId = order.id;
    renderRecentOrderChips();

    const stage = ORDER_STAGES[order.stageIndex] || ORDER_STAGES[0];
    el.trackOrderId.textContent = order.id;
    el.trackCustomer.textContent = order.customerName;
    el.trackEta.textContent = stage.eta;
    el.trackTotal.textContent = formatNPR(order.total);
    el.trackProgressFill.style.width = `${stage.progress}%`;

    const summary = order.items.map((i) => `${i.qty}× ${i.name}`).join(", ");
    el.trackItemsSummary.textContent = `Items: ${summary}`;

    el.trackStages.querySelectorAll(".track-step").forEach((stepEl) => {
      const idx = Number(stepEl.dataset.stage);
      stepEl.classList.remove("completed", "current");
      if (idx < order.stageIndex) {
        stepEl.classList.add("completed");
      } else if (idx === order.stageIndex) {
        stepEl.classList.add("current");
      }
    });

    el.advanceStageBtn.disabled = order.stageIndex >= ORDER_STAGES.length - 1;
    el.advanceStageBtn.textContent =
      order.stageIndex >= ORDER_STAGES.length - 1
        ? "✓ Order Delivered"
        : "▶ Simulate Next Delivery Stage";
  }

  function advanceTrackedStage() {
    const order = state.orders.find((o) => o.id === state.trackedOrderId);
    if (!order) return;

    if (order.stageIndex < ORDER_STAGES.length - 1) {
      order.stageIndex += 1;
      saveStorage(STORAGE_KEYS.ORDERS, state.orders);
      renderTracking(order.id);
      renderAdminDashboard();
      showToast(`${order.id} updated to: ${ORDER_STAGES[order.stageIndex].label}`, "success");
    }
  }

  // ------------------------------------------------------------------------
  // 12. ADMIN DASHBOARD DEMO
  // ------------------------------------------------------------------------
  function renderAdminDashboard() {
    const totalSales = state.orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const totalOrders = state.orders.length;
    const deliveredOrders = state.orders.filter((o) => o.stageIndex === 3).length;
    const activeOrders = totalOrders - deliveredOrders;

    el.adminTotalSales.textContent = formatNPR(totalSales);
    el.adminTotalOrders.textContent = totalOrders;
    el.adminActiveOrders.textContent = activeOrders;
    el.adminDeliveredOrders.textContent = deliveredOrders;

    if (state.orders.length === 0) {
      el.adminOrdersContainer.innerHTML = `<p class="empty-state">No orders saved in browser storage yet.</p>`;
      return;
    }

    el.adminOrdersContainer.innerHTML = state.orders
      .map((order) => {
        const itemsHTML = order.items
          .map((i) => `<div>${i.qty} × ${escapeHTML(i.name)} (${formatNPR(i.price * i.qty)})</div>`)
          .join("");

        const optionsHTML = ORDER_STAGES.map(
          (st, idx) =>
            `<option value="${idx}" ${order.stageIndex === idx ? "selected" : ""}>${st.label}</option>`
        ).join("");

        const dateLabel = new Date(order.createdAt).toLocaleString([], {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        return `
          <article class="admin-order-card">
            <div>
              <div class="admin-order-id">${escapeHTML(order.id)} • ${formatNPR(order.total)}</div>
              <div class="admin-order-meta">
                <strong>${escapeHTML(order.customerName)}</strong> • ${escapeHTML(order.phone)}<br />
                ${escapeHTML(order.address)}<br />
                <small>${dateLabel} • ${escapeHTML(order.paymentMethod)}</small>
                ${order.notes ? `<br /><small>Note: ${escapeHTML(order.notes)}</small>` : ""}
              </div>
            </div>

            <div class="admin-items-list">${itemsHTML}</div>

            <div class="admin-status-control">
              <label for="status-${order.id}" class="tracking-label">Update Status</label>
              <select id="status-${order.id}" class="status-select" data-admin-order-id="${order.id}">
                ${optionsHTML}
              </select>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // ------------------------------------------------------------------------
  // 13. MODALS & NAVIGATION HELPERS
  // ------------------------------------------------------------------------
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function setupScrollEffects() {
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".nav-link");

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll(".reveal").forEach((node) => revealObserver.observe(node));

    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      el.navbar.classList.toggle("scrolled", y > 20);
      el.backToTopBtn.classList.toggle("visible", y > 450);

      let currentId = "home";
      sections.forEach((sec) => {
        if (y >= sec.offsetTop - 130) {
          currentId = sec.id;
        }
      });
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
      });
    });
  }

  // ------------------------------------------------------------------------
  // 14. EVENT LISTENERS
  // ------------------------------------------------------------------------
  function bindEvents() {
    // Theme Toggle
    el.themeToggleBtn.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    // Mobile Menu Drawer
    el.mobileMenuBtn.addEventListener("click", () => {
      const isOpen = el.mobileDrawer.classList.toggle("open");
      el.mobileMenuBtn.classList.toggle("open", isOpen);
      el.mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
      el.mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    });

    el.mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        el.mobileDrawer.classList.remove("open");
        el.mobileMenuBtn.classList.remove("open");
      });
    });

    // Quick Wishlist Button -> Scroll to Menu & Filter Favorites
    el.wishlistQuickBtn.addEventListener("click", () => {
      setCategoryFilter("Favorites");
      document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
    });

    // Category Filter Buttons
    el.categoryFilters.addEventListener("click", (e) => {
      const pill = e.target.closest(".filter-pill");
      if (!pill) return;
      setCategoryFilter(pill.dataset.category);
    });

    // Footer Category Jump Links
    document.querySelectorAll("[data-jump-category]").forEach((link) => {
      link.addEventListener("click", () => {
        setCategoryFilter(link.dataset.jumpCategory);
      });
    });

    // Menu Search
    el.menuSearchInput.addEventListener("input", () => {
      state.searchQuery = el.menuSearchInput.value;
      el.clearSearchBtn.classList.toggle("hidden", state.searchQuery.length === 0);
      renderMenu();
    });

    el.clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      el.menuSearchInput.value = "";
      el.clearSearchBtn.classList.add("hidden");
      renderMenu();
    });

    el.resetFiltersBtn.addEventListener("click", () => {
      state.searchQuery = "";
      el.menuSearchInput.value = "";
      el.clearSearchBtn.classList.add("hidden");
      setCategoryFilter("All");
    });

    // Delegated Clicks for Add to Cart & Favorites across Featured & Menu Grids
    document.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add-id]");
      if (addBtn) {
        addToCart(addBtn.dataset.addId);
        return;
      }

      const favBtn = e.target.closest("[data-fav-id]");
      if (favBtn) {
        toggleWishlist(favBtn.dataset.favId);
        return;
      }

      const specialBtn = e.target.closest(".add-special-btn");
      if (specialBtn) {
        addToCart(specialBtn.dataset.dishId);
        return;
      }

      const offerCouponBtn = e.target.closest(".apply-coupon-btn");
      if (offerCouponBtn) {
        applyCouponCode(offerCouponBtn.dataset.coupon, true);
        return;
      }

      const closeModalTrigger = e.target.closest("[data-close-modal]");
      if (closeModalTrigger) {
        closeModal(closeModalTrigger.dataset.closeModal);
      }
    });

    // Cart Drawer Controls
    el.cartToggleBtn.addEventListener("click", openCartDrawer);
    el.footerCartBtn.addEventListener("click", openCartDrawer);
    el.closeCartBtn.addEventListener("click", closeCartDrawer);
    el.cartBackdrop.addEventListener("click", closeCartDrawer);

    el.cartItemsContainer.addEventListener("click", (e) => {
      const qtyBtn = e.target.closest("[data-qty-action]");
      if (qtyBtn) {
        const delta = qtyBtn.dataset.qtyAction === "inc" ? 1 : -1;
        updateCartQty(qtyBtn.dataset.id, delta);
        return;
      }
      const removeBtn = e.target.closest("[data-remove-id]");
      if (removeBtn) {
        removeFromCart(removeBtn.dataset.removeId);
      }
    });

    el.applyCartCouponBtn.addEventListener("click", () => {
      applyCouponCode(el.cartCouponInput.value, false);
    });

    el.clearCartBtn.addEventListener("click", () => {
      if (state.cart.length === 0) return;
      clearCart();
      showToast("Cart cleared");
    });

    el.proceedCheckoutBtn.addEventListener("click", openCheckoutModal);

    // Checkout Payment Method Toggle
    el.checkoutForm.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        el.onlinePaymentPlaceholder.classList.toggle(
          "hidden",
          radio.value !== "Online Payment (Demo)" || !radio.checked
        );
      });
    });

    el.checkoutForm.addEventListener("submit", handleCheckoutSubmit);

    el.trackPlacedOrderBtn.addEventListener("click", () => {
      closeModal("checkoutModal");
      document.getElementById("tracking").scrollIntoView({ behavior: "smooth" });
    });

    // Delivery Tracking
    el.trackingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const inputId = el.trackingOrderInput.value.trim();
      if (!inputId) {
        showToast("Enter an Order ID to track.", "error");
        return;
      }
      const found = state.orders.find((o) => o.id.toUpperCase() === inputId.toUpperCase());
      if (!found) {
        showToast(`Order "${inputId}" not found in browser storage.`, "error");
        return;
      }
      renderTracking(found.id);
      showToast(`Showing status for ${found.id}`, "success");
    });

    el.recentOrderChips.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-track-chip]");
      if (!chip) return;
      el.trackingOrderInput.value = chip.dataset.trackChip;
      renderTracking(chip.dataset.trackChip);
    });

    el.advanceStageBtn.addEventListener("click", advanceTrackedStage);

    // Admin Dashboard Triggers
    const openAdmin = () => {
      el.mobileDrawer.classList.remove("open");
      el.mobileMenuBtn.classList.remove("open");
      renderAdminDashboard();
      openModal("adminModal");
    };
    el.adminToggleBtn.addEventListener("click", openAdmin);
    el.mobileAdminBtn.addEventListener("click", openAdmin);
    el.openAdminFromContact.addEventListener("click", openAdmin);
    el.footerAdminBtn.addEventListener("click", openAdmin);

    el.adminOrdersContainer.addEventListener("change", (e) => {
      const select = e.target.closest("[data-admin-order-id]");
      if (!select) return;
      const orderId = select.dataset.adminOrderId;
      const newStage = Number(select.value);
      const order = state.orders.find((o) => o.id === orderId);
      if (order) {
        order.stageIndex = newStage;
        saveStorage(STORAGE_KEYS.ORDERS, state.orders);
        renderAdminDashboard();
        if (state.trackedOrderId === orderId) {
          renderTracking(orderId);
        }
        showToast(`Admin: ${orderId} set to "${ORDER_STAGES[newStage].label}"`, "success");
      }
    });

    el.resetDemoOrdersBtn.addEventListener("click", () => {
      state.orders = createSampleOrders();
      saveStorage(STORAGE_KEYS.ORDERS, state.orders);
      state.trackedOrderId = state.orders[0].id;
      renderAdminDashboard();
      renderTracking(state.trackedOrderId);
      showToast("Sample demo orders restored");
    });

    // Newsletter Validation
    el.newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = el.newsletterEmail.value.trim();
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isValid) {
        el.newsletterFeedback.textContent = "Please enter a valid email address.";
        el.newsletterFeedback.className = "form-feedback error";
        return;
      }

      el.newsletterFeedback.textContent = "Subscribed! Use code SAFFRON15 for 15% off today.";
      el.newsletterFeedback.className = "form-feedback success";
      el.newsletterEmail.value = "";
      showToast("Subscribed to Saffron & Ember updates!", "success");
    });

    // Back to Top
    el.backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Escape key closes open drawers/modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCartDrawer();
        closeModal("checkoutModal");
        closeModal("adminModal");
      }
    });
  }

  // ------------------------------------------------------------------------
  // 15. INITIALIZATION
  // ------------------------------------------------------------------------
  function init() {
    applyTheme(state.theme);

    // Attach image fallback handlers to static HTML images too
    document.querySelectorAll("img").forEach((img) => {
      attachImageFallback(img, img.alt);
    });

    if (state.coupon) {
      el.cartCouponInput.value = state.coupon;
    }

    updateWishlistBadge();
    renderFeaturedDishes();
    renderMenu();
    renderCart();
    renderTracking(state.trackedOrderId);
    renderAdminDashboard();
    syncWhatsAppLink();
    setupScrollEffects();
    bindEvents();
    hidePreloader();
  }

  document.addEventListener("DOMContentLoaded", init);
})();