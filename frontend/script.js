const categories = ['All', 'Food', 'Medical', 'Pooja', 'Pickles', 'Appalam', 'Snacks', 'Agarbathi'];
const productGrid = document.getElementById('productGrid');
const cartList = document.getElementById('cartList');
const cartTotal = document.getElementById('cartTotal');
const orderForm = document.getElementById('orderForm');
const invoiceCard = document.getElementById('invoiceCard');
const invoiceContent = document.getElementById('invoiceContent');
const darkModeToggle = document.getElementById('darkModeToggle');
const categoryButtons = document.querySelectorAll('.category-item');

let products = [];
let cart = {};
let activeCategory = 'All';

const fetchProducts = async () => {
  try {
    const response = await fetch('/api/products');
    products = await response.json();
    renderProducts();
  } catch (error) {
    productGrid.innerHTML = '<p class="error-message">Unable to load products right now.</p>';
    console.error(error);
  }
};

const renderProducts = () => {
  const visibleProducts = activeCategory === 'All'
    ? products
    : products.filter(product => product.category === activeCategory);

  if (!visibleProducts.length) {
    productGrid.innerHTML = '<p class="empty-state">No products found for this category.</p>';
    return;
  }

  productGrid.innerHTML = visibleProducts.map(product => {
    const quantity = cart[product._id] ? cart[product._id].quantity : 0;
    const itemTotal = quantity * product.price;
    return `
    <article class="product-card" data-id="${product._id}">
      <img src="${product.imageUrl}" alt="${product.name}">
      <div class="product-meta">
        <div>
          <h3>${product.name}</h3>
          <p>${product.category}</p>
        </div>
        <span class="price-tag">₹${product.price.toFixed(0)}</span>
      </div>
      <div class="quantity-controls">
        <button type="button" data-action="decrement" data-id="${product._id}">-</button>
        <span>${quantity}</span>
        <button type="button" data-action="increment" data-id="${product._id}">+</button>
      </div>
      <p class="item-total">Item total: ₹${itemTotal.toFixed(0)}</p>
    </article>
  `;
  }).join('');
};

const updateCart = (productId, action) => {
  const product = products.find(item => item._id === productId);
  if (!product) return;

  const current = cart[productId] || { ...product, quantity: 0 };

  if (action === 'increment') {
    current.quantity += 1;
  }
  if (action === 'decrement') {
    current.quantity = Math.max(current.quantity - 1, 0);
  }

  if (current.quantity === 0) {
    delete cart[productId];
  } else {
    cart[productId] = current;
  }

  renderProducts();
  renderCart();
};

const renderCart = () => {
  const entries = Object.values(cart);
  if (entries.length === 0) {
    cartList.innerHTML = '<li class="cart-empty">Your cart is empty.</li>';
    cartTotal.textContent = '₹0';
    return;
  }

  cartList.innerHTML = entries.map(item => `
    <li class="cart-item">
      <div>
        <p>${item.name}</p>
        <small>${item.category}</small>
      </div>
      <span>₹${(item.price * item.quantity).toFixed(0)}</span>
    </li>
  `).join('');

  const total = entries.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotal.textContent = `₹${total.toFixed(0)}`;
};

productGrid.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  const productId = button.dataset.id;
  if (action && productId) {
    updateCart(productId, action);
  }
});

categoryButtons.forEach(button => {
  button.addEventListener('click', () => {
    categoryButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    activeCategory = button.dataset.category;
    renderProducts();
  });
});

orderForm.addEventListener('submit', async event => {
  event.preventDefault();
  const entries = Object.values(cart);
  if (!entries.length) {
    alert('Add some products to the cart before placing an order.');
    return;
  }

  const payload = {
    products: entries.map(item => ({
      productId: item._id,
      name: item.name,
      category: item.category,
      price: item.price,
      quantity: item.quantity
    })),
    total: entries.reduce((sum, item) => sum + item.price * item.quantity, 0),
    customer: {
      name: document.getElementById('customerName').value.trim(),
      phone: document.getElementById('customerPhone').value.trim(),
      address: document.getElementById('customerAddress').value.trim(),
      paymentMethod: document.getElementById('paymentMethod').value
    }
  };

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error('Could not place order.');
    }

    const order = await response.json();
    showInvoice(order);
    cart = {};
    renderProducts();
    renderCart();
    orderForm.reset();
  } catch (error) {
    alert('Unable to place order. Try again later.');
    console.error(error);
  }
});

const showInvoice = (order) => {
  const lines = order.products.map(item => `
    <div class="invoice-row">
      <span>${item.name} × ${item.quantity}</span>
      <strong>₹${(item.price * item.quantity).toFixed(0)}</strong>
    </div>
  `).join('');

  invoiceContent.innerHTML = `
    <div class="invoice-row"><span>Customer</span><strong>${order.customer.name}</strong></div>
    <div class="invoice-row"><span>Phone</span><strong>${order.customer.phone}</strong></div>
    <div class="invoice-row"><span>Payment</span><strong>${order.customer.paymentMethod}</strong></div>
    <div class="invoice-row"><span>Address</span><strong>${order.customer.address}</strong></div>
    <div class="invoice-divider"></div>
    ${lines}
    <div class="invoice-row"><span>Grand Total</span><strong>₹${order.total.toFixed(0)}</strong></div>
    <p class="invoice-note">Order ID: ${order._id}</p>
  `;

  invoiceCard.classList.remove('hidden');
};

const setupDarkMode = () => {
  const stored = localStorage.getItem('theme');
  if (stored === 'dark') {
    document.body.classList.add('dark');
    darkModeToggle.textContent = '☀️';
  }

  darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    darkModeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });
};

window.addEventListener('load', () => {
  fetchProducts();
  renderCart();
  setupDarkMode();
});
