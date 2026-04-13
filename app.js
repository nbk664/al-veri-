// Ürün Veritabanı (JSON)
const products = [
    { 
        id: "p1", 
        isim: "Kars Eski Kaşarı", 
        fiyat: 350, 
        yore: "Kars", 
        aciklama: "Geleneksel yöntemlerle dinlendirilmiş, yoğun aromalı artisan eski kaşar.",
        image: "images/kars_kasari.png"
    },
    { 
        id: "p2", 
        isim: "Obruk Peyniri", 
        fiyat: 420, 
        yore: "Karaman", 
        aciklama: "Mağaralarda olgunlaştırılmış, karakteristik dokulu ve eşsiz aromalı tulum peyniri.",
        image: "images/obruk_peyniri.png"
    },
    { 
        id: "p3", 
        isim: "İsli Çerkes Peyniri", 
        fiyat: 280, 
        yore: "Karadeniz", 
        aciklama: "Meşe odunu ateşinde tütsülenmiş, doğal ve leziz, az tuzlu peynir.",
        image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=400&q=80" // Placeholder
    },
    { 
        id: "p4", 
        isim: "Ezine Klasik İnek", 
        fiyat: 250, 
        yore: "Çanakkale", 
        aciklama: "Tam yağlı, ağızda dağılan tescilli ve klasik blok beyaz peynir.",
        image: "https://images.unsplash.com/photo-1559561853-08451507cbe7?auto=format&fit=crop&w=400&q=80" // Placeholder
    }
];

// --- COOKIE YÖNETİMİ ---

function setCookie(name, value, days = 7) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = name + '=' + encodeURIComponent(JSON.stringify(value)) + '; expires=' + expires + '; path=/';
}

function getCookie(name) {
    return document.cookie.split('; ').reduce((r, v) => {
        const parts = v.split('=');
        return parts[0] === name ? decodeURIComponent(parts[1]) : r;
    }, '');
}

function deleteCookie(name) {
    document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
}

// --- SEPET DURUMU ---
let cart = [];

function loadCart() {
    const savedCart = getCookie('gourmet_cart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
        } catch (e) {
            cart = [];
        }
    }
    renderCart();
}

function saveCart() {
    setCookie('gourmet_cart', cart);
    renderCart();
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    showToast(`${product.isim} sepete eklendi`);
}

function updateQuantity(productId, delta) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== productId);
    }
    saveCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
}

function clearCart() {
    cart = [];
    deleteCookie('gourmet_cart');
    renderCart();
}

// --- DOM ETKİLEŞİMLERİ & RENDER ---

const productsGrid = document.getElementById('products-grid');
const cartOverlay = document.getElementById('cart-overlay');
const cartToggleBtn = document.getElementById('cart-toggle');
const cartCloseBtn = document.getElementById('cart-close');
const cartItemsContainer = document.getElementById('cart-items');
const cartBadge = document.getElementById('cart-badge');
const cartTotalPrice = document.getElementById('cart-total-price');
const clearCartBtn = document.getElementById('clear-cart-btn');
const toastEl = document.getElementById('toast');

function renderProducts() {
    productsGrid.innerHTML = products.map(p => `
        <div class="product-card">
            <div class="product-img-wrapper">
                <span class="product-yore">${p.yore}</span>
                <img src="${p.image}" alt="${p.isim}" class="product-img" loading="lazy" />
            </div>
            <div class="product-content">
                <h3 class="product-title">${p.isim}</h3>
                <p class="product-desc">${p.aciklama}</p>
                <div class="product-footer">
                    <span class="product-price">${p.fiyat} ₺</span>
                    <button class="add-to-cart-btn" onclick="addToCart('${p.id}')">
                        <i data-lucide="plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    // lucide iconlarını yeniden oluştur
    lucide.createIcons();
}

function renderCart() {
    // Toplam rozeti ve fiyatı
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.fiyat * item.quantity), 0);
    
    cartBadge.textContent = totalQty;
    
    // Eğer cart boş ve rozet görünmesin isteniyorsa:
    cartBadge.style.display = totalQty > 0 ? 'flex' : 'none';
    
    cartTotalPrice.textContent = `${totalPrice} ₺`;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="cart-empty-message">
                <i data-lucide="shopping-basket"></i>
                <p>Sepetiniz şu an boş.</p>
            </div>
        `;
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.isim}" class="cart-item-img" />
                <div class="cart-item-details">
                    <div>
                        <div class="cart-item-header">
                            <h4 class="cart-item-title">${item.isim}</h4>
                            <span class="cart-item-price">${item.fiyat * item.quantity} ₺</span>
                        </div>
                        <div class="cart-item-yore">${item.yore} Yöresi</div>
                    </div>
                    <div class="cart-item-controls">
                        <div class="qty-controls">
                            <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)"><i data-lucide="minus"></i></button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)"><i data-lucide="plus"></i></button>
                        </div>
                        <button class="remove-item-btn" onclick="removeFromCart('${item.id}')">Kaldır</button>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    lucide.createIcons();
}

// Toast mesajı gösterme
let toastTimeout;
function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toastEl.classList.remove('show');
    }, 2500);
}

// Event Listeners
cartToggleBtn.addEventListener('click', () => {
    cartOverlay.classList.add('active');
});

cartCloseBtn.addEventListener('click', () => {
    cartOverlay.classList.remove('active');
});

// Modal dışına tıklayınca kapatma
cartOverlay.addEventListener('click', (e) => {
    if (e.target === cartOverlay) {
        cartOverlay.classList.remove('active');
    }
});

clearCartBtn.addEventListener('click', () => {
    if(confirm('Sepetinizdeki tüm ürünleri silmek istediğinize emin misiniz?')) {
        clearCart();
    }
});

// Başlangıç Yüklemesi
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    loadCart();
});
