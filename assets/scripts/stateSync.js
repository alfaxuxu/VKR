// stateSync.js - единый скрипт для всех страниц
const API_BASE_URL = 'http://localhost:3000/api';

// Глобальное состояние
window.globalState = window.globalState || {
    favoritesCount: 0,
    cartCount: 0,
    favorites: new Set(),
    cart: new Set()
};

// Обновление счетчиков в хедере
function updateHeaderCounters() {
    const favoriteBadges = document.querySelectorAll('.favorite-badge-desktop, .favorite-badge-mobile');
    const cartBadges = document.querySelectorAll('.cart-badge-desktop, .cart-badge-mobile');
    
    favoriteBadges.forEach(badge => {
        if (window.globalState.favoritesCount > 0) {
            badge.textContent = window.globalState.favoritesCount;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    });
    
    cartBadges.forEach(badge => {
        if (window.globalState.cartCount > 0) {
            badge.textContent = window.globalState.cartCount;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    });
    
    // Сохраняем в localStorage
    localStorage.setItem('globalState', JSON.stringify({
        favoritesCount: window.globalState.favoritesCount,
        cartCount: window.globalState.cartCount,
        favorites: Array.from(window.globalState.favorites),
        cart: Array.from(window.globalState.cart)
    }));
}

// Загрузка с сервера
async function loadFromServer() {
    try {
        const [favoritesRes, cartRes] = await Promise.all([
            fetch(`${API_BASE_URL}/favorites`),
            fetch(`${API_BASE_URL}/cart`)
        ]);
        
        if (favoritesRes.ok) {
            const data = await favoritesRes.json();
            if (data.success && data.favorites) {
                window.globalState.favorites.clear();
                data.favorites.forEach(p => window.globalState.favorites.add(p.id));
                window.globalState.favoritesCount = window.globalState.favorites.size;
            }
        }
        
        if (cartRes.ok) {
            const data = await cartRes.json();
            if (data.success && data.cart) {
                window.globalState.cart.clear();
                data.cart.forEach(item => window.globalState.cart.add(item.product.id));
                window.globalState.cartCount = window.globalState.cart.size;
            }
        }
        
        updateHeaderCounters();
        return true;
    } catch (error) {
        return false;
    }
}

// Загрузка из localStorage
function loadFromLocalStorage() {
    const saved = localStorage.getItem('globalState');
    if (saved) {
        try {
            const state = JSON.parse(saved);
            window.globalState.favoritesCount = state.favoritesCount || 0;
            window.globalState.cartCount = state.cartCount || 0;
            window.globalState.favorites = new Set(state.favorites || []);
            window.globalState.cart = new Set(state.cart || []);
            updateHeaderCounters();
            return true;
        } catch(e) {}
    }
    return false;
}

// API для других скриптов
window.addToFavorites = async function(id) {
    if (window.globalState.favorites.has(id)) return;
    window.globalState.favorites.add(id);
    window.globalState.favoritesCount = window.globalState.favorites.size;
    updateHeaderCounters();
    await fetch(`${API_BASE_URL}/favorites/${id}`, { method: 'POST' }).catch(e => console.log(e));
};

window.removeFromFavorites = async function(id) {
    if (!window.globalState.favorites.has(id)) return;
    window.globalState.favorites.delete(id);
    window.globalState.favoritesCount = window.globalState.favorites.size;
    updateHeaderCounters();
    await fetch(`${API_BASE_URL}/favorites/${id}`, { method: 'DELETE' }).catch(e => console.log(e));
};

window.addToCart = async function(id) {
    if (window.globalState.cart.has(id)) return;
    window.globalState.cart.add(id);
    window.globalState.cartCount = window.globalState.cart.size;
    updateHeaderCounters();
    await fetch(`${API_BASE_URL}/cart/${id}`, { method: 'POST' }).catch(e => console.log(e));
};

window.removeFromCart = async function(id) {
    if (!window.globalState.cart.has(id)) return;
    window.globalState.cart.delete(id);
    window.globalState.cartCount = window.globalState.cart.size;
    updateHeaderCounters();
    await fetch(`${API_BASE_URL}/cart/${id}`, { method: 'DELETE' }).catch(e => console.log(e));
};

window.isFavorite = (id) => window.globalState.favorites.has(id);
window.isInCart = (id) => window.globalState.cart.has(id);

// Синхронизация между вкладками
window.addEventListener('storage', (e) => {
    if (e.key === 'globalState' && e.newValue) {
        const state = JSON.parse(e.newValue);
        window.globalState.favoritesCount = state.favoritesCount;
        window.globalState.cartCount = state.cartCount;
        window.globalState.favorites = new Set(state.favorites);
        window.globalState.cart = new Set(state.cart);
        updateHeaderCounters();
        if (typeof window.syncPageState === 'function') window.syncPageState();
    }
});

// Сохраняем перед уходом
window.addEventListener('beforeunload', () => {
    const state = {
        favoritesCount: window.globalState.favoritesCount,
        cartCount: window.globalState.cartCount,
        favorites: Array.from(window.globalState.favorites),
        cart: Array.from(window.globalState.cart)
    };
    localStorage.setItem('globalState', JSON.stringify(state));
});

// Инициализация
(async function() {
    const loaded = await loadFromServer();
    if (!loaded) loadFromLocalStorage();
})();