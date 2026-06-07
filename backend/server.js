const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const favoritesRoutes = require('./routes/favorites');
const cartRoutes = require('./routes/cart');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Логирование запросов (для отладки)
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Маршруты API
app.use('/api/favorites', favoritesRoutes);
app.use('/api/cart', cartRoutes);

// Корневой маршрут API
app.get('/api', (req, res) => {
    res.json({
        name: 'Electronics Marketplace API',
        version: '1.0.0',
        endpoints: {
            favorites: {
                list: 'GET /api/favorites',
                add: 'POST /api/favorites/:productId',
                remove: 'DELETE /api/favorites/:productId',
                check: 'GET /api/favorites/check/:productId'
            },
            cart: {
                list: 'GET /api/cart',
                add: 'POST /api/cart/:productId',
                remove: 'DELETE /api/cart/:productId',
                update: 'PUT /api/cart/:productId',
                clear: 'DELETE /api/cart'
            }
        }
    });
});

// Обработка 404 для API
app.use('/api/*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found'
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📦 API доступен по адресу http://localhost:${PORT}/api`);
    console.log(`❤️  Избранное: http://localhost:${PORT}/api/favorites`);
    console.log(`🛒 Корзина: http://localhost:${PORT}/api/cart`);
});