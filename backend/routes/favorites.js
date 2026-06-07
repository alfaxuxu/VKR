const express = require('express');
const router = express.Router();
const store = require('../data/store');

// GET /api/favorites - получить все избранные товары
router.get('/', (req, res) => {
    const favoritesIds = store.getFavorites();
    const favoriteProducts = favoritesIds.map(id => store.getProductById(id));
    res.json({
        success: true,
        favorites: favoriteProducts
    });
});

// GET /api/favorites/:productId - получить товар из избранного (ТОЛЬКО если он там есть)
router.get('/:productId', (req, res) => {
    const productId = parseInt(req.params.productId);
    
    // Проверяем, есть ли товар в избранном
    const isFavorite = store.isFavorite(productId);
    
    if (!isFavorite) {
        return res.status(404).json({
            success: false,
            message: `Товар с id=${productId} не найден в избранном`,
            productId: productId,
            isFavorite: false
        });
    }
    
    // Товар есть в избранном - возвращаем полную информацию
    const product = store.getProductById(productId);
    
    res.json({
        success: true,
        productId: productId,
        product: product,
        isFavorite: true
    });
});

// POST /api/favorites/:productId - добавить товар в избранное
router.post('/:productId', (req, res) => {
    const productId = parseInt(req.params.productId);
    
    // Проверяем, существует ли такой товар вообще
    const product = store.getProductById(productId);
    if (!product) {
        return res.status(404).json({
            success: false,
            message: `Товар с id=${productId} не существует`
        });
    }
    
    // Проверяем, не в избранном ли уже
    if (store.isFavorite(productId)) {
        return res.status(400).json({
            success: false,
            message: `Товар с id=${productId} уже в избранном`
        });
    }
    
    const success = store.addToFavorites(productId);
    
    if (success) {
        res.json({
            success: true,
            message: 'Товар добавлен в избранное',
            productId: productId,
            product: product,
            isFavorite: true
        });
    } else {
        res.status(500).json({
            success: false,
            message: 'Ошибка при добавлении товара в избранное'
        });
    }
});

// DELETE /api/favorites/:productId - удалить товар из избранного
router.delete('/:productId', (req, res) => {
    const productId = parseInt(req.params.productId);
    
    // Проверяем, есть ли товар в избранном
    if (!store.isFavorite(productId)) {
        return res.status(404).json({
            success: false,
            message: `Товар с id=${productId} не найден в избранном`
        });
    }
    
    const removed = store.removeFromFavorites(productId);
    
    if (removed) {
        res.json({
            success: true,
            message: 'Товар удален из избранного',
            productId: productId,
            isFavorite: false
        });
    } else {
        res.status(500).json({
            success: false,
            message: 'Ошибка при удалении товара из избранного'
        });
    }
});

module.exports = router;