/* =========================================================
   MiniShop — JS base + Effetti visivi
   ========================================================= */

const EURO = (n) => n.toLocaleString("it-IT", { style: "currency", currency: "EUR" });

/* ---- Dati mock ---- */
const PRODUCTS = [
    { id: "P001", name: "Cuffie Wireless Pro", price: 89.9, category: "Audio", desc: "Cuffie over-ear con cancellazione del rumore e 30h di autonomia.", img: makeImg("Cuffie", "#8ab4ff") },
    { id: "P002", name: "Speaker Bluetooth 10W", price: 39.5, category: "Audio", desc: "Compatto, resistente agli spruzzi, suono potente.", img: makeImg("Speaker", "#7dd56f") },
    { id: "P003", name: "Smartwatch Fit", price: 59.0, category: "Wearables", desc: "Monitoraggio attività, cardio, notifiche. Autonomia 7 giorni.", img: makeImg("Watch", "#ffcf6b") },
    { id: "P004", name: "Zaino Tech 20L", price: 44.9, category: "Accessori", desc: "Tasca laptop 15”, tessuto water-resistant, peso 650g.", img: makeImg("Zaino", "#ffa0a0") },
    { id: "P005", name: "Mouse Ergonomico", price: 24.9, category: "Periferiche", desc: "Impugnatura comoda, 6 tasti programmabili, 1600 DPI.", img: makeImg("Mouse", "#cba6f7") },
    { id: "P006", name: "Tastiera Mech TKL", price: 69.0, category: "Periferiche", desc: "Switch meccanici silenziosi, layout ITA, retroilluminata.", img: makeImg("TKL", "#6fd5b8") },
    { id: "P007", name: "Power Bank 20.000mAh", price: 29.9, category: "Accessori", desc: "USB-C PD 20W, due porte USB-A, display percentuale.", img: makeImg("PB 20k", "#f28b82") },
    { id: "P008", name: "Lampada Smart E27", price: 12.9, category: "Casa", desc: "RGB, dimmerabile, App/Assistenti vocali.", img: makeImg("Lamp", "#aecbfa") },
    { id: "P009", name: "Telecamera Wi-Fi", price: 49.0, category: "Casa", desc: "1080p, visione notturna, rilevazione movimento.", img: makeImg("Cam", "#ffd6a5") },
    { id: "P010", name: "Cavo USB-C 1m", price: 6.5, category: "Accessori", desc: "Rivestimento in nylon, ricarica rapida 60W.", img: makeImg("Cavo", "#b4f8c8") },
];

/* Placeholder SVG */
function makeImg(label, color = "#8ab4ff") {
    const svg = encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>
  <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
    <stop offset='0' stop-color='${color}' stop-opacity='.9'/>
    <stop offset='1' stop-color='#0f1220' stop-opacity='.9'/>
  </linearGradient></defs>
  <rect width='100%' height='100%' fill='url(#g)'/>
  <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
    font-family='system-ui,Segoe UI,Roboto' font-weight='700' font-size='56' fill='white' opacity='.9'>${label}</text>
</svg>`);
    return `data:image/svg+xml;charset=UTF-8,${svg}`;
}

/* ---- Stato ---- */
const state = { query: "", category: "tutte", sort: "pop", cart: new Map() };
const LS_CART_KEY = "minishop_cart_v1";

/* ---- Helpers ---- */
const qs = (sel, el = document) => el.querySelector(sel);
const qsa = (sel, el = document) => [...el.querySelectorAll(sel)];
const byId = (id) => PRODUCTS.find(p => p.id === id);

function saveCart() { localStorage.setItem(LS_CART_KEY, JSON.stringify([...state.cart.values()])); }
function loadCart() {
    try {
        const raw = localStorage.getItem(LS_CART_KEY); if (!raw) return;
        JSON.parse(raw).forEach(it => state.cart.set(it.id, { id: it.id, qty: it.qty }));
    } catch (e) { console.warn("Cart load failed:", e); }
}

/* ---- Catalogo ---- */
function renderCategories() {
    const select = qs("#categorySelect");
    const cats = [...new Set(PRODUCTS.map(p => p.category))].sort();
    cats.forEach(c => { const o = document.createElement("option"); o.value = c; o.textContent = c; select.appendChild(o); });
}

function filterAndSort(products) {
    let out = products.filter(p => {
        const okCat = state.category === "tutte" || p.category === state.category;
        const q = state.query.trim().toLowerCase();
        const okQ = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
        return okCat && okQ;
    });
    switch (state.sort) {
        case "price-asc": out.sort((a, b) => a.price - b.price); break;
        case "price-desc": out.sort((a, b) => b.price - a.price); break;
        case "name-asc": out.sort((a, b) => a.name.localeCompare(b.name)); break;
        case "name-desc": out.sort((a, b) => b.name.localeCompare(a.name)); break;
        default: out.sort((a, b) => b.id.localeCompare(a.id));
    }
    return out;
}

function productCard(p) {
    return `
  <article class="card reveal" data-id="${p.id}">
    <div class="card-media">
      <img src="${p.img}" alt="${p.name}" />
    </div>
    <div class="card-body">
      <h3 class="card-title">${p.name}</h3>
      <div class="card-cat">${p.category}</div>
      <div class="card-actions">
        <span class="price">${EURO(p.price)}</span>
        <button class="btn primary" data-add="${p.id}">Aggiungi</button>
        <button class="icon-btn" title="Dettagli" data-detail="${p.id}">ℹ️</button>
      </div>
    </div>
  </article>`;
}

function renderCatalog() {
    const grid = qs("#productsGrid");
    const empty = qs("#emptyState");
    const list = filterAndSort(PRODUCTS);
    grid.innerHTML = list.map(productCard).join("");
    empty.hidden = list.length > 0;

    enhanceCards();          // tilt + pointer glow
    observeReveal(".reveal"); // fade-in on scroll
}

/* ---- Carrello ---- */
function cartCount() { let n = 0; for (const it of state.cart.values()) n += it.qty; return n; }
function cartSubtotal() { let s = 0; for (const it of state.cart.values()) { const p = byId(it.id); s += p.price * it.qty; } return s; }

function addToCart(id, qty = 1) {
    const old = state.cart.get(id);
    const nextQty = (old?.qty || 0) + qty;
    state.cart.set(id, { id, qty: nextQty });
    saveCart();
    updateCartUI();
    const p = byId(id);
    showToast(`➕ ${p.name} aggiunto al carrello`);
}

function removeFromCart(id) { state.cart.delete(id); saveCart(); updateCartUI(); }
function setQty(id, qty) { if (qty <= 0) { removeFromCart(id); return; } state.cart.set(id, { id, qty }); saveCart(); updateCartUI(); }
function emptyCart() { state.cart.clear(); saveCart(); updateCartUI(); }

function renderCartList() {
    const ul = qs("#cartList");
    if (state.cart.size === 0) { ul.innerHTML = `<li class="empty-state" style="padding:1rem">Il carrello è vuoto.</li>`; return; }
    ul.innerHTML = [...state.cart.values()].map(it => {
        const p = byId(it.id);
        return `
      <li class="cart-item" data-id="${p.id}">
        <img src="${p.img}" alt="${p.name}" />
        <div>
          <h4 class="cart-item-title">${p.name}</h4>
          <div class="qty-row">
            <button class="qty-btn" data-dec="${p.id}">−</button>
            <span aria-live="polite">${it.qty}</span>
            <button class="qty-btn" data-inc="${p.id}">+</button>
            <button class="remove-btn" data-remove="${p.id}">Rimuovi</button>
          </div>
        </div>
        <div class="cart-price">${EURO(p.price * it.qty)}</div>
      </li>`;
    }).join("");
}

function updateCartUI() {
    qs("#cartCount").textContent = cartCount();
    renderCartList();
    qs("#cartSubtotal").textContent = EURO(cartSubtotal());
    renderCheckoutSummary();
}

/* ---- Drawer / Modal ---- */
function openCart() {
    const d = qs("#cartDrawer");
    d.classList.add("open");
    d.classList.add("enter");     // trigger keyframes (CSS patch)
    setTimeout(() => d.classList.remove("enter"), 400);
    qs("#overlay").hidden = false;
    d.setAttribute("aria-hidden", "false");
}
function closeCart() {
    qs("#cartDrawer").classList.remove("open");
    qs("#overlay").hidden = true;
    qs("#cartDrawer").setAttribute("aria-hidden", "true");
}

function openProductModal(p) {
    const dlg = qs("#productModal");
    qs("#pmTitle").textContent = p.name;
    qs("#pmDesc").textContent = p.desc;
    qs("#pmPrice").textContent = EURO(p.price);
    const img = qs("#pmImg"); img.src = p.img; img.alt = p.name;
    const btn = qs("#pmAddBtn");
    btn.onclick = () => { addToCart(p.id, 1); dlg.close(); openCart(); };
    dlg.showModal();
    dlg.classList.add("pop");      // anim in
    setTimeout(() => dlg.classList.remove("pop"), 280);
}

/* ---- Navigazione sezioni ---- */
function showSection(idToShow) {
    ["catalogo", "checkout", "orderSuccess"].forEach(id => {
        qs("#" + id).hidden = id !== idToShow;
    });
    if (idToShow === "checkout") {
        closeCart();
        renderCheckoutSummary();
    } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

/* ---- Checkout ---- */
const SHIPPING = 4.90;
function renderCheckoutSummary() {
    if (qs("#checkout").hidden) return;
    const ul = qs("#checkoutList");
    if (state.cart.size === 0) {
        ul.innerHTML = `<li class="empty-state" style="padding:.5rem 0">Nessun articolo nel carrello.</li>`;
        qs("#coSubtotal").textContent = EURO(0);
        qs("#coTotal").textContent = EURO(0);
        return;
    }
    ul.innerHTML = [...state.cart.values()].map(it => {
        const p = byId(it.id);
        return `<li class="summary-item"><span>${p.name} × ${it.qty}</span><strong>${EURO(p.price * it.qty)}</strong></li>`;
    }).join("");
    const sub = cartSubtotal();
    qs("#coSubtotal").textContent = EURO(sub);
    qs("#coShipping").textContent = EURO(SHIPPING);
    qs("#coTotal").textContent = EURO(sub + SHIPPING);
}

function validateField(input, message) {
    const small = input.closest(".form-field")?.querySelector(".error");
    if (!small) return true;
    let valid = true;
    if (input.hasAttribute("required") && !input.value.trim()) valid = false;
    if (valid && input.pattern) {
        try { valid = new RegExp(input.pattern).test(input.value.trim()); } catch { }
    }
    small.textContent = valid ? "" : (message || "Campo non valido");
    return valid;
}

function handleCheckoutSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;

    const fields = ["coName", "coEmail", "coPhone", "coAddress", "coCity", "coZip"].map(id => qs("#" + id));
    const okBase = fields.every(inp => validateField(inp));

    const method = form.querySelector('input[name="payment"]:checked')?.value;
    let okPay = true;
    if (method === "card") {
        okPay = validateField(qs("#cardNumber")) & validateField(qs("#cardExp")) & validateField(qs("#cardCvc"));
    }
    if (!okBase || !okPay) {
        const firstError = form.querySelector(".error:not(:empty)");
        if (firstError) firstError.previousElementSibling?.focus?.();
        return;
    }
    if (state.cart.size === 0) { alert("Il carrello è vuoto."); return; }

    // Ordine confermato (mock)
    emptyCart();
    showSection("orderSuccess");
    confetti();                    // 🎉 effetto
    showToast("Ordine confermato 🎉");
}

/* ---- Effetti Visivi ---- */

/* Ripple su bottoni .btn / .icon-btn (delegation) */
function createRipple(e) {
    const target = e.target.closest(".btn, .icon-btn, .qty-btn");
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const d = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - d / 2;
    const y = e.clientY - rect.top - d / 2;
    const circle = document.createElement("span");
    circle.className = "ripple";
    circle.style.width = circle.style.height = d + "px";
    circle.style.left = x + "px"; circle.style.top = y + "px";
    target.appendChild(circle);
    setTimeout(() => circle.remove(), 500);
}

/* Tilt / parallax sulle card */
function enhanceCards() {
    qsa(".card").forEach(card => {
        let raf = null;
        const maxTilt = 8; // gradi
        function onMove(ev) {
            const r = card.getBoundingClientRect();
            const px = (ev.clientX - r.left) / r.width - 0.5;
            const py = (ev.clientY - r.top) / r.height - 0.5;
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                card.style.transform = `rotateY(${px * maxTilt}deg) rotateX(${-py * maxTilt}deg) translateY(-2px)`;
            });
        }
        function onLeave() {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                card.style.transform = "translateY(0) rotateX(0) rotateY(0)";
            });
        }
        card.addEventListener("mousemove", onMove);
        card.addEventListener("mouseleave", onLeave);
    });
}

/* Reveal on scroll (fade-in) */
function observeReveal(selector) {
    const els = qsa(selector);
    if (!els.length) return;
    const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
            if (en.isIntersecting) { en.target.classList.add("revealed"); io.unobserve(en.target); }
        });
    }, { threshold: 0.12 });
    els.forEach(el => io.observe(el));
}

/* Toast */
let toastBox = null;
function ensureToastBox() {
    if (!toastBox) {
        toastBox = document.createElement("div");
        toastBox.id = "toastBox";
        document.body.appendChild(toastBox);
    }
}
function showToast(msg) {
    ensureToastBox();
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    toastBox.appendChild(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => {
        t.classList.remove("show");
        setTimeout(() => t.remove(), 200);
    }, 2200);
}

/* Confetti semplice (canvas) */
function confetti() {
    const cnv = document.createElement("canvas");
    cnv.className = "confetti";
    document.body.appendChild(cnv);
    const ctx = cnv.getContext("2d");
    let w, h, id, t0;
    const N = 120;
    const parts = [];
    function resize() { w = cnv.width = innerWidth; h = cnv.height = innerHeight; }
    resize(); window.addEventListener("resize", resize, { once: true });
    for (let i = 0; i < N; i++) {
        parts.push({
            x: Math.random() * w, y: -20 - Math.random() * h * 0.3,
            vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3,
            size: 6 + Math.random() * 6, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.2,
            color: `hsl(${Math.random() * 360},90%,60%)`
        });
    }
    function draw(t) {
        if (!t0) t0 = t;
        const dt = (t - t0) / 16.7; t0 = t;
        ctx.clearRect(0, 0, w, h);
        parts.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.rot += p.vr;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
        });
        if (parts.every(p => p.y > h + 40)) { cancelAnimationFrame(id); cnv.remove(); return; }
        id = requestAnimationFrame(draw);
    }
    id = requestAnimationFrame(draw);
}

/* ---- Event binding ---- */
function bindEvents() {
    // Toolbar
    qs("#searchInput").addEventListener("input", e => { state.query = e.target.value; renderCatalog(); });
    qs("#categorySelect").addEventListener("change", e => { state.category = e.target.value; renderCatalog(); });
    qs("#sortSelect").addEventListener("change", e => { state.sort = e.target.value; renderCatalog(); });

    // Click nel catalogo (delegation)
    qs("#productsGrid").addEventListener("click", e => {
        const addId = e.target.closest("[data-add]")?.getAttribute("data-add");
        if (addId) { addToCart(addId, 1); return; }
        const detId = e.target.closest("[data-detail]")?.getAttribute("data-detail");
        if (detId) { openProductModal(byId(detId)); return; }
    });

    // Drawer carrello
    qsa("[data-open-cart]").forEach(btn => btn.addEventListener("click", openCart));
    qsa("[data-close-cart]").forEach(btn => btn.addEventListener("click", closeCart));
    qs("#overlay").addEventListener("click", closeCart);

    qs("#cartList").addEventListener("click", e => {
        const dec = e.target.closest("[data-dec]")?.getAttribute("data-dec");
        const inc = e.target.closest("[data-inc]")?.getAttribute("data-inc");
        const rem = e.target.closest("[data-remove]")?.getAttribute("data-remove");
        if (dec) { const it = state.cart.get(dec); setQty(dec, (it?.qty || 1) - 1); }
        if (inc) { const it = state.cart.get(inc); setQty(inc, (it?.qty || 0) + 1); }
        if (rem) { removeFromCart(rem); }
    });

    // Pulsanti carrello
    qs("[data-empty-cart]").addEventListener("click", emptyCart);
    qs("[data-go-checkout]").addEventListener("click", () => showSection("checkout"));

    // Modale prodotto
    qs("[data-close-modal]").addEventListener("click", () => qs("#productModal").close());

    // Checkout
    qs("#checkoutForm").addEventListener("submit", handleCheckoutSubmit);
    qsa("[data-back-to-shop]").forEach(btn => btn.addEventListener("click", () => showSection("catalogo")));

    // Metodo pagamento → mostra/nascondi campi carta
    const cardFields = qs("#cardFields");
    document.addEventListener("change", e => {
        if (e.target.name === "payment") {
            cardFields.style.display = e.target.value === "card" ? "grid" : "none";
        }
    });

    // Ripple globale
    document.addEventListener("click", createRipple, { passive: true });
}

/* ---- Init ---- */
function init() {
    qs("#year").textContent = new Date().getFullYear();
    renderCategories();
    renderCatalog();
    loadCart();
    updateCartUI();
    bindEvents();
    // brand → home (SPA)
    const brand = document.querySelector(".brand");
    if (brand) {
        brand.addEventListener("click", (e) => { e.preventDefault(); showSection("catalogo"); closeCart(); });
    }
}
document.addEventListener("DOMContentLoaded", init);
