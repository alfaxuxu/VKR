const express = require('express');
const router = express.Router();
const store = require('../data/store');

// GET /api/cart - получить всю корзину
router.get('/', (req, res) => {
    const cartItems = store.getCart();
    const total = store.getCartTotal();
    const count = store.getCartCount();
    
    res.json({
        success: true,
        cart: cartItems,
        total: total,
        count: count
    });
});

// GET /api/cart/:productId - получить товар из корзины (ТОЛЬКО если он там есть)
router.get('/:productId', (req, res) => {
    const productId = parseInt(req.params.productId);
    
    // Проверяем, есть ли товар в корзине
    const inCart = store.isInCart(productId);
    
    if (!inCart) {
        return res.status(404).json({
            success: false,
            message: `Товар с id=${productId} не найден в корзине`,
            productId: productId,
            inCart: false
        });
    }
    
    // Товар есть в корзине - возвращаем полную информацию
    const product = store.getProductById(productId);
    const quantity = store.getCartQuantity(productId);
    
    res.json({
        success: true,
        productId: productId,
        product: product,
        inCart: true,
        quantity: quantity
    });
});

// POST /api/cart/:productId - добавить товар в корзину
router.post('/:productId', (req, res) => {
    const productId = parseInt(req.params.productId);
    const quantity = req.body.quantity || 1;
    
    // Проверяем, существует ли такой товар вообще
    const product = store.getProductById(productId);
    if (!product) {
        return res.status(404).json({
            success: false,
            message: `Товар с id=${productId} не существует`
        });
    }
    
    const success = store.addToCart(productId, quantity);
    
    if (success) {
        res.json({
            success: true,
            message: 'Товар добавлен в корзину',
            productId: productId,
            product: product,
            quantity: store.getCartCount(),
            total: store.getCartTotal()
        });
    } else {
        res.status(500).json({
            success: false,
            message: 'Ошибка при добавлении товара в корзину'
        });
    }
});

// DELETE /api/cart/:productId - удалить товар из корзины
router.delete('/:productId', (req, res) => {
    const productId = parseInt(req.params.productId);
    
    // Проверяем, есть ли товар в корзине
    if (!store.isInCart(productId)) {
        return res.status(404).json({
            success: false,
            message: `Товар с id=${productId} не найден в корзине`
        });
    }
    
    const removed = store.removeFromCart(productId);
    
    if (removed) {
        res.json({
            success: true,
            message: 'Товар удален из корзины',
            productId: productId,
            quantity: store.getCartCount(),
            total: store.getCartTotal()
        });
    } else {
        res.status(500).json({
            success: false,
            message: 'Ошибка при удалении товара из корзины'
        });
    }
});

// PUT /api/cart/:productId - обновить количество товара в корзине
router.put('/:productId', (req, res) => {
    const productId = parseInt(req.params.productId);
    const { quantity } = req.body;
    
    if (typeof quantity !== 'number' || quantity < 0) {
        return res.status(400).json({
            success: false,
            message: 'Некорректное количество'
        });
    }
    
    // Проверяем, есть ли товар в корзине
    if (!store.isInCart(productId)) {
        return res.status(404).json({
            success: false,
            message: `Товар с id=${productId} не найден в корзине`
        });
    }
    
    const success = store.updateCartQuantity(productId, quantity);
    
    if (success) {
        res.json({
            success: true,
            message: 'Количество обновлено',
            productId: productId,
            quantity: store.getCartCount(),
            total: store.getCartTotal()
        });
    } else {
        res.status(500).json({
            success: false,
            message: 'Ошибка при обновлении количества'
        });
    }
});

// DELETE /api/cart - очистить корзину
router.delete('/', (req, res) => {
    store.clearCart();
    res.json({
        success: true,
        message: 'Корзина очищена',
        quantity: 0,
        total: 0
    });
});

module.exports = router;