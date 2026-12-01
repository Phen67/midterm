const EXCHANGE_RATE = 4100;

const products = [
  { id: 1, name: "Wireless Mouse", category: "Peripherals", price: 18.0, stock: 18, image: "assets/images/logo/Wireless Mouse.jpg" },
  { id: 2, name: "Mechanical Keyboard", category: "Peripherals", price: 45.0, stock: 12, image: "assets/images/logo/Mechanical Keyboard.jpg" },
  { id: 3, name: "RGB Gaming Headset", category: "Audio", price: 35.0, stock: 8, image: "assets/images/logo/RGB Gaming Headset.jpg" },
  { id: 4, name: "Aluminum Laptop Stand", category: "Desk", price: 28.0, stock: 14, image: "assets/images/logo/Aluminum Laptop Stand.jpg" },
  { id: 5, name: "24-inch Curved Monitor", category: "Displays", price: 149.0, stock: 5, image: "assets/images/logo/24-inch Curved Monitor.jpg" },
  { id: 6, name: "SSD 1TB NVMe", category: "Storage", price: 59.0, stock: 7, image: "assets/images/logo/SSD 1TB NVMe (990 PRO).jpg" },
  { id: 7, name: "USB Flash Drive", category: "Storage", price: 12.5, stock: 25, image: "assets/images/logo/USB Flash Drive.jpg" },
  { id: 8, name: "Gaming Desktop PC", category: "Desktops", price: 699.0, stock: 4, image: "assets/images/logo/Destop.jpg" }
];

let cart = [];
let selectedCategory = "All";

function getAvailableStock(product) {
  const found = cart.find((item) => item.id === product.id);
  return product.stock - (found ? found.qty : 0);
}

function renderCategories() {
  const wrap = document.getElementById("categoryFilters");
  if (!wrap) return;

  const categories = ["All", ...new Set(products.map((p) => p.category))];
  wrap.innerHTML = categories
    .map(
      (cat, i) => `
      <button
        type="button"
        class="filter-chip ${cat === selectedCategory ? "active" : ""}"
        data-idx="${i}"
      >
        ${cat}
      </button>
    `
    )
    .join("");

  wrap.querySelectorAll(".filter-chip").forEach((btn, i) => {
    btn.addEventListener("click", () => {
      selectedCategory = categories[i];
      renderCategories();
      renderCards();
    });
  });
}

function renderCards() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const term = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();

  const matches = products.filter((p) => {
    const okCat = selectedCategory === "All" || p.category === selectedCategory;
    const okSearch = p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term);
    return okCat && okSearch;
  });

  if (matches.length === 0) {
    grid.innerHTML = `<p class="empty-note">No products found.</p>`;
    return;
  }

  grid.innerHTML = matches
    .map((p) => {
      const left = getAvailableStock(p);
      return `
        <article class="p-card">
          <div class="p-img-wrap">
            <img
              src="${encodeURI(p.image)}"
              alt="${p.name}"
              onerror="this.onerror=null; this.src='https://placehold.co/200x150?text=No+Image';"
            />
          </div>
          <span class="p-cat">${p.category}</span>
          <h3 class="p-title">${p.name}</h3>
          <div class="p-meta">
            <span class="p-price">$${p.price.toFixed(2)}</span>
            <span class="p-stock">Stock: ${left}</span>
          </div>
          <button
            type="button"
            class="primary-btn"
            onclick="addItem(${p.id})"
            ${left <= 0 ? "disabled" : ""}
          >
            ${left <= 0 ? "Sold Out" : "Add to Cart"}
          </button>
        </article>
      `;
    })
    .join("");
}

function addItem(id) {
  const product = products.find((p) => p.id === id);
  if (!product || getAvailableStock(product) <= 0) return;

  const existing = cart.find((c) => c.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }

  refreshCart();
  renderCards();
}

function updateQty(id, delta) {
  const idx = cart.findIndex((c) => c.id === id);
  if (idx === -1) return;

  const product = products.find((p) => p.id === id);
  const next = cart[idx].qty + delta;

  if (next <= 0) {
    cart.splice(idx, 1);
  } else if (product && next <= product.stock) {
    cart[idx].qty = next;
  }

  refreshCart();
  renderCards();
}

function getCartTotals() {
  const qty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const vat = subtotal * 0.1;
  const total = subtotal + vat;
  return { qty, subtotal, vat, total };
}

function formatUSDAndKHR(usd) {
  const khr = Math.round(usd * EXCHANGE_RATE).toLocaleString("en-US");
  return `$${usd.toFixed(2)} (${khr} ៛)`;
}

function refreshCart() {
  const countEl = document.getElementById("cartCount");
  const listEl = document.getElementById("cartItems");
  const subEl = document.getElementById("subtotalText");
  const vatEl = document.getElementById("vatText");
  const totEl = document.getElementById("totalText");

  const { qty, subtotal, vat, total } = getCartTotals();

  if (countEl) countEl.textContent = qty;
  if (subEl) subEl.textContent = `$${subtotal.toFixed(2)}`;
  if (vatEl) vatEl.textContent = `$${vat.toFixed(2)}`;
  if (totEl) totEl.textContent = `$${total.toFixed(2)}`;

  if (!listEl) return;

  if (cart.length === 0) {
    listEl.innerHTML = `<p class="empty-note">Your cart is empty.</p>`;
    return;
  }

  listEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-row">
        <div>
          <strong>${item.name}</strong><br />
          <small>$${item.price.toFixed(2)} each</small>
        </div>
        <div class="qty-group">
          <button type="button" onclick="updateQty(${item.id}, -1)">-</button>
          <span>${item.qty}</span>
          <button type="button" onclick="updateQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

function setModalOpen(open) {
  document.getElementById("cartModal")?.classList.toggle("hidden", !open);
}

function setCheckoutModalOpen(open) {
  document.getElementById("checkoutModal")?.classList.toggle("hidden", !open);
}

document.addEventListener("DOMContentLoaded", () => {
  renderCategories();
  renderCards();
  refreshCart();

  document.getElementById("searchInput")?.addEventListener("input", renderCards);
  document.getElementById("cartBtn")?.addEventListener("click", () => setModalOpen(true));
  document.getElementById("closeModalBtn")?.addEventListener("click", () => setModalOpen(false));
  document.getElementById("cartBackdrop")?.addEventListener("click", () => setModalOpen(false));

  document.getElementById("checkoutBtn")?.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }
    const { total } = getCartTotals();
    const amountEl = document.getElementById("checkoutAmount");
    if (amountEl) {
      amountEl.textContent = formatUSDAndKHR(total);
    }
    setModalOpen(false);
    setCheckoutModalOpen(true);
  });

  document.getElementById("closeCheckoutBtn")?.addEventListener("click", () => {
    setCheckoutModalOpen(false);
  });

  document.getElementById("cancelCheckoutBtn")?.addEventListener("click", () => {
    setCheckoutModalOpen(false);
  });

  document.getElementById("checkoutBackdrop")?.addEventListener("click", () => {
    setCheckoutModalOpen(false);
  });

  document.getElementById("checkoutForm")?.addEventListener("submit", (e) => {
    e.preventDefault();

    cart.forEach((item) => {
      const product = products.find((p) => p.id === item.id);
      if (product) {
        product.stock = Math.max(0, product.stock - item.qty);
      }
    });

    alert("Checkout complete!");
    cart = [];
    refreshCart();
    renderCards();
    e.target.reset();
    setCheckoutModalOpen(false);
  });
});