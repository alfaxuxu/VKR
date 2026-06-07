// Хранилище данных в памяти
const products = [
    { id: 0, name: 'Смартфон Apple iPhone 15 Pro', price: '124 990 ₽', image: './assets/img/photo1.jpg' },
    { id: 1, name: 'Наушники Sony WH-1000XM5', price: '34 990 ₽', image: './assets/img/photo2.jpg' },
    { id: 2, name: 'ПК HYPERPC WARRIOR GeForce RTX 4060 Ti Dual 8G', price: '219 700 ₽', image: './assets/img/photo3.jpg' },
    { id: 3, name: 'Смартфон Samsung Galaxy S24', price: '89 990 ₽', image: './assets/img/photo4.jpg' },
    { id: 4, name: 'Ноутбук Lenovo Yoga Slim 7', price: '79 990 ₽', image: './assets/img/photo5.jpg' },
    { id: 5, name: 'Планшет Apple iPad Air (5 gen)', price: '74 990 ₽', image: './assets/img/photo6.jpg' },
    { id: 6, name: 'Веб-камера Logitech Brio 4K', price: '16 990 ₽', image: './assets/img/photo7.jpg' },
    { id: 7, name: 'Игровой ПК HYPERPC X600', price: '189 990 ₽', image: './assets/img/photo8.jpg' }
];

const userState = {
    favorites: new Set(),
    cart: new Map()
};

function getAllProducts() {
    return products;
}

function getProductById(id) {
    return products[id];
}

// Работа с избранным
function getFavorites() {
    return Array.from(userState.favorites);
}

function addToFavorites(productId) {
    if (products[productId]) {
        userState.favorites.add(productId);
        return true;
    }
    return false;
}

function removeFromFavorites(productId) {
    return userState.favorites.delete(productId);
}

function isFavorite(productId) {
    return userState.favorites.has(productId);
}

// Работа с корзиной
function getCart() {
    const cartItems = [];
    for (const [productId, quantity] of userState.cart) {
        if (products[productId]) {
            cartItems.push({
                product: products[productId],
                quantity: quantity
            });
        }
    }
    return cartItems;
}

function addToCart(productId, quantity = 1) {
    if (!products[productId]) return false;
    
    const currentQuantity = userState.cart.get(productId) || 0;
    userState.cart.set(productId, currentQuantity + quantity);
    return true;
}

function removeFromCart(productId) {
    return userState.cart.delete(productId);
}

function updateCartQuantity(productId, quantity) {
    if (!products[productId]) return false;
    
    if (quantity <= 0) {
        return userState.cart.delete(productId);
    }
    
    userState.cart.set(productId, quantity);
    return true;
}

function getCartCount() {
    let count = 0;
    for (const quantity of userState.cart.values()) {
        count += quantity;
    }
    return count;
}

function getCartTotal() {
    let total = 0;
    for (const [productId, quantity] of userState.cart) {
        const priceString = products[productId].price;
        const priceNumber = parseInt(priceString.replace(/[^\d]/g, ''), 10);
        total += priceNumber * quantity;
    }
    return total;
}

function clearCart() {
    userState.cart.clear();
}

// НОВЫЕ МЕТОДЫ:
function isInCart(productId) {
    return userState.cart.has(productId);
}

function getCartQuantity(productId) {
    return userState.cart.get(productId) || 0;
}

module.exports = {
    getAllProducts,
    getProductById,
    getFavorites,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    getCart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    getCartCount,
    getCartTotal,
    clearCart,
    isInCart,        // НОВЫЙ
    getCartQuantity  // НОВЫЙ
};