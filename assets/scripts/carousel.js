// Массив товаров
const cardsData = [
    { id: 0, image: './assets/img/photo1.jpg', title: 'Смартфон Apple iPhone 15 Pro', price: '124 990 ₽' },
    { id: 1, image: './assets/img/photo2.jpg', title: 'Наушники Sony WH-1000XM5', price: '34 990 ₽' },
    { id: 2, image: './assets/img/photo3.jpg', title: 'ПК HYPERPC WARRIOR GeForce RTX 4060 Ti Dual 8G', price: '219 700 ₽' },
    { id: 3, image: './assets/img/photo4.jpg', title: 'Смартфон Samsung Galaxy S24', price: '89 990 ₽' },
    { id: 4, image: './assets/img/photo5.jpg', title: 'Ноутбук Lenovo Yoga Slim 7', price: '79 990 ₽' },
    { id: 5, image: './assets/img/photo6.jpg', title: 'Планшет Apple iPad Air (5 gen)', price: '74 990 ₽' },
    { id: 6, image: './assets/img/photo7.jpg', title: 'Веб-камера Logitech Brio 4K', price: '16 990 ₽' },
    { id: 7, image: './assets/img/photo8.jpg', title: 'Игровой ПК HYPERPC X600', price: '189 990 ₽' }
];

const carouselState = { new: 0, popular: 0 };

function visibleCards() {
    if (window.innerWidth < 576) return 1;
    if (window.innerWidth < 992) return 2;
    if (window.innerWidth < 1200) return 3;
    return 4;
}

function initCarousel(trackId, type = 'new') {
    const track = document.getElementById(trackId);
    if (!track) return;

    const data = type === 'popular' ? [...cardsData].reverse() : cardsData;
    const getIndex = (i) => type === 'popular' ? cardsData.length - 1 - i : i;

    track.innerHTML = data.map((card, i) => {
        const idx = getIndex(i);
        const isFav = window.isFavorite ? window.isFavorite(idx) : false;
        const inCart = window.isInCart ? window.isInCart(idx) : false;
        
        return `
            <div class="card product-card" data-index="${idx}">
                <img src="${card.image}" class="card-img-top" alt="${card.title}">
                <div class="card-body">
                    <h5 class="card-title product-title">${card.title}</h5>
                    <div class="card-price product-price mb-3">${card.price}</div>
                    <div class="d-flex gap-2 mt-auto">
                        <button class="btn-favorite ${isFav ? 'active' : ''}" onclick="toggleFavorite(${idx})">
                            <i class="bi bi-heart"></i>
                        </button>
                        <button class="cart-btn btn ${inCart ? 'btn-success' : 'btn-primary'} flex-grow-1" onclick="toggleCart(${idx})">
                            ${inCart ? '<i class="bi bi-check2 me-2"></i>В корзине' : '<i class="bi bi-cart-plus me-2"></i>В корзину'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    updateCarousel(trackId, type);
}

function updateCarousel(trackId, type) {
    const track = document.getElementById(trackId);
    if (!track) return;
    const card = track.querySelector('.product-card');
    if (!card) return;
    const width = card.offsetWidth + 20;
    track.style.transform = `translateX(-${carouselState[type] * width}px)`;
}

function moveSlide(dir, type) {
    const max = Math.max(0, cardsData.length - visibleCards());
    const newPos = carouselState[type] + dir;
    carouselState[type] = newPos < 0 ? max : (newPos > max ? 0 : newPos);
    updateCarousel(type === 'popular' ? 'popularTrack' : 'cardsTrack', type);
}

window.toggleFavorite = async function(id) {
    const isFav = window.isFavorite(id);
    if (isFav) {
        await window.removeFromFavorites(id);
    } else {
        await window.addToFavorites(id);
    }
    document.querySelectorAll(`[data-index="${id}"] .btn-favorite`).forEach(btn => {
        if (!isFav) btn.classList.add('active');
        else btn.classList.remove('active');
    });
};

window.toggleCart = async function(id) {
    const inCart = window.isInCart(id);
    if (inCart) {
        await window.removeFromCart(id);
    } else {
        await window.addToCart(id);
    }
    document.querySelectorAll(`[data-index="${id}"] .cart-btn`).forEach(btn => {
        if (!inCart) {
            btn.innerHTML = '<i class="bi bi-check2 me-2"></i>В корзине';
            btn.className = 'cart-btn btn btn-success flex-grow-1';
        } else {
            btn.innerHTML = '<i class="bi bi-cart-plus me-2"></i>В корзину';
            btn.className = 'cart-btn btn btn-primary flex-grow-1';
        }
    });
};

window.syncPageState = function() {
    document.querySelectorAll('.product-card').forEach(card => {
        const idx = parseInt(card.dataset.index);
        const favBtn = card.querySelector('.btn-favorite');
        const cartBtn = card.querySelector('.cart-btn');
        
        if (window.isFavorite(idx)) favBtn.classList.add('active');
        else favBtn.classList.remove('active');
        
        if (window.isInCart(idx)) {
            cartBtn.innerHTML = '<i class="bi bi-check2 me-2"></i>В корзине';
            cartBtn.className = 'cart-btn btn btn-success flex-grow-1';
        } else {
            cartBtn.innerHTML = '<i class="bi bi-cart-plus me-2"></i>В корзину';
            cartBtn.className = 'cart-btn btn btn-primary flex-grow-1';
        }
    });
};

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        initCarousel('cardsTrack', 'new');
        initCarousel('popularTrack', 'popular');
    }, 200);
    
    window.addEventListener('resize', () => {
        updateCarousel('cardsTrack', 'new');
        updateCarousel('popularTrack', 'popular');
    });
});