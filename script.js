
// ==================== MENU DATA ====================
const menuData = [
    { id: 1, name: 'Margherita Pizza', category: 'mains', price: 12.99, description: 'Classic pizza with fresh mozzarella, basil and tomato sauce', emoji: '🍕' },
    { id: 2, name: 'Caesar Salad', category: 'appetizers', price: 8.99, description: 'Crisp romaine, parmesan, croutons with classic Caesar dressing', emoji: '🥗' },
    { id: 3, name: 'Grilled Salmon', category: 'mains', price: 18.99, description: 'Fresh atlantic salmon fillet with lemon butter sauce', emoji: '🐟' },
    { id: 4, name: 'Chocolate Lava Cake', category: 'desserts', price: 7.99, description: 'Warm chocolate cake with melting center and vanilla ice cream', emoji: '🍰' },
    { id: 5, name: 'Bruschetta', category: 'appetizers', price: 6.99, description: 'Toasted bread with tomatoes, garlic, and fresh basil', emoji: '🍞' },
    { id: 6, name: 'Iced Coffee', category: 'beverages', price: 4.99, description: 'Cold brew coffee with ice and your choice of milk', emoji: '☕' },
    { id: 7, name: 'Ribeye Steak', category: 'mains', price: 24.99, description: 'Premium cut ribeye steak cooked to perfection with garlic butter', emoji: '🥩' },
    { id: 8, name: 'Tiramisu', category: 'desserts', price: 8.99, description: 'Traditional Italian dessert with mascarpone and espresso', emoji: '🍮' },
    { id: 9, name: 'Calamari Fritti', category: 'appetizers', price: 9.99, description: 'Crispy fried squid with marinara sauce', emoji: '🦑' },
    { id: 10, name: 'Fresh Orange Juice', category: 'beverages', price: 3.99, description: 'Freshly squeezed orange juice', emoji: '🧡' },
    { id: 11, name: 'Chicken Parmigiana', category: 'mains', price: 15.99, description: 'Breaded chicken breast with marinara and melted mozzarella', emoji: '🍗' },
    { id: 12, name: 'Strawberry Cheesecake', category: 'desserts', price: 8.99, description: 'Creamy cheesecake topped with fresh strawberries', emoji: '🍓' }
];

class Cart {
    constructor() {
        this.items = this.loadFromLocalStorage();
    }

    loadFromLocalStorage() {
        const saved = localStorage.getItem('restaurantCart');
        return saved ? JSON.parse(saved) : [];
    }

    saveToLocalStorage() {
        localStorage.setItem('restaurantCart', JSON.stringify(this.items));
    }

    addItem(menuItem, quantity = 1) {
        const existingItem = this.items.find(item => item.id === menuItem.id);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({ ...menuItem, quantity });
        }
        this.saveToLocalStorage();
        this.updateCartCount();
    }

    removeItem(itemId) {
        this.items = this.items.filter(item => item.id !== itemId);
        this.saveToLocalStorage();
        this.updateCartCount();
    }

    updateQuantity(itemId, quantity) {
        const item = this.items.find(entry => entry.id === itemId);
        if (item) {
            item.quantity = Math.max(1, quantity);
            this.saveToLocalStorage();
            this.updateCartCount();
        }
    }

    getSubtotal() {
        return this.items.reduce((total, item) => total + item.price * item.quantity, 0);
    }

    getTax() {
        return this.getSubtotal() * 0.1;
    }

    getDelivery() {
        return this.items.length > 0 ? 2.99 : 0;
    }

    getTotal() {
        return this.getSubtotal() + this.getTax() + this.getDelivery();
    }

    clear() {
        this.items = [];
        this.saveToLocalStorage();
        this.updateCartCount();
    }

    updateCartCount() {
        const count = this.items.reduce((total, item) => total + item.quantity, 0);
        document.querySelectorAll('.cart-count').forEach((element) => {
            element.textContent = count;
        });
    }
}

const cart = new Cart();

function showNotification(message) {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 1800);
}

function renderMenu(filter = 'all') {
    const menuGrid = document.getElementById('menuGrid');
    if (!menuGrid) return;

    const filteredItems = menuData.filter(item => filter === 'all' || item.category === filter);
    menuGrid.innerHTML = filteredItems.map(item => `
        <article class="menu-item">
            <div class="menu-item-image">${item.emoji}</div>
            <div class="menu-item-content">
                <span class="menu-item-category">${item.category}</span>
                <h3>${item.name}</h3>
                <p class="menu-item-description">${item.description}</p>
                <div class="menu-item-footer">
                    <span class="menu-item-price">$${item.price.toFixed(2)}</span>
                    <button class="menu-item-btn" onclick="addToCart(${item.id})">Add to Cart</button>
                </div>
            </div>
        </article>
    `).join('');
}

function addToCart(itemId) {
    const item = menuData.find(menuItem => menuItem.id === itemId);
    if (!item) return;

    cart.addItem(item);
    showNotification(`${item.name} added to cart`);
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const deliveryEl = document.getElementById('delivery');
    const totalEl = document.getElementById('total');

    if (!cartItems) return;

    if (cart.items.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <p>Your cart is empty.</p>
                <a href="menu.html" class="btn btn-primary">Browse Menu</a>
            </div>
        `;
    } else {
        cartItems.innerHTML = cart.items.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">${item.emoji}</div>
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)} each</p>
                </div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                    <button class="remove-btn" onclick="removeCartItem(${item.id})">Remove</button>
                </div>
            </div>
        `).join('');
    }

    if (subtotalEl) subtotalEl.textContent = `$${cart.getSubtotal().toFixed(2)}`;
    if (taxEl) taxEl.textContent = `$${cart.getTax().toFixed(2)}`;
    if (deliveryEl) deliveryEl.textContent = `$${cart.getDelivery().toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${cart.getTotal().toFixed(2)}`;
}

function changeQuantity(itemId, delta) {
    const item = cart.items.find(cartItem => cartItem.id === itemId);
    if (!item) return;

    const nextQuantity = item.quantity + delta;
    if (nextQuantity <= 0) {
        cart.removeItem(itemId);
        renderCart();
        return;
    }

    item.quantity = nextQuantity;
    cart.saveToLocalStorage();
    cart.updateCartCount();
    renderCart();
}

function removeCartItem(itemId) {
    cart.removeItem(itemId);
    renderCart();
}

function checkout() {
    if (cart.items.length === 0) {
        showNotification('Your cart is empty.');
        return;
    }

    showNotification('Order placed successfully!');
    cart.clear();
    renderCart();
}

document.addEventListener('DOMContentLoaded', function () {
    cart.updateCartCount();

    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            filterButtons.forEach(button => button.classList.remove('active'));
            this.classList.add('active');
            renderMenu(this.getAttribute('data-filter'));
        });
    });

    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', checkout);
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            showNotification('Thank you! We will get back to you soon.');
            contactForm.reset();
        });
    }

    renderMenu('all');
    renderCart();
});
