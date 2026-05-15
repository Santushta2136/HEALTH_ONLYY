const productForm = document.getElementById('productForm');
const productIdField = document.getElementById('productId');
const productName = document.getElementById('productName');
const productCategory = document.getElementById('productCategory');
const productPrice = document.getElementById('productPrice');
const productImage = document.getElementById('productImage');
const productStock = document.getElementById('productStock');
const productTableBody = document.querySelector('#productTable tbody');
const orderTableBody = document.querySelector('#orderTable tbody');
const resetFormButton = document.getElementById('resetForm');

const fetchProducts = async () => {
  const response = await fetch('/api/products');
  const products = await response.json();
  renderProductTable(products);
};

const fetchOrders = async () => {
  const response = await fetch('/api/orders');
  const orders = await response.json();
  renderOrderTable(orders);
};

const renderProductTable = (products) => {
  productTableBody.innerHTML = products.map(product => `
    <tr>
      <td>${product.name}</td>
      <td>${product.category}</td>
      <td>₹${product.price.toFixed(0)}</td>
      <td>${product.stock}</td>
      <td>
        <button class="action-button edit-button" data-id="${product._id}" data-action="edit">Edit</button>
        <button class="action-button delete-button" data-id="${product._id}" data-action="delete">Delete</button>
      </td>
    </tr>
  `).join('');
};

const renderOrderTable = (orders) => {
  orderTableBody.innerHTML = orders.map(order => `
    <tr>
      <td>${order.customer.name}</td>
      <td>₹${order.total.toFixed(0)}</td>
      <td>${order.customer.paymentMethod}</td>
      <td>${order.status}</td>
      <td>${new Date(order.createdAt).toLocaleString()}</td>
    </tr>
  `).join('');
};

const clearForm = () => {
  productIdField.value = '';
  productForm.reset();
  productStock.value = 100;
};

productForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = {
    name: productName.value.trim(),
    category: productCategory.value,
    price: Number(productPrice.value),
    imageUrl: productImage.value.trim(),
    stock: Number(productStock.value)
  };

  const productId = productIdField.value;
  const url = productId ? `/api/products/${productId}` : '/api/products';
  const method = productId ? 'PUT' : 'POST';

  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (response.ok) {
    await fetchProducts();
    clearForm();
  } else {
    alert('Unable to save product.');
  }
});

resetFormButton.addEventListener('click', clearForm);

productTableBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === 'edit') {
    const response = await fetch(`/api/products`);
    const products = await response.json();
    const product = products.find(item => item._id === id);
    if (product) {
      productIdField.value = product._id;
      productName.value = product.name;
      productCategory.value = product.category;
      productPrice.value = product.price;
      productImage.value = product.imageUrl;
      productStock.value = product.stock;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  if (action === 'delete') {
    const confirmed = confirm('Delete this product permanently?');
    if (!confirmed) return;
    const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (response.ok) {
      await fetchProducts();
    } else {
      alert('Unable to delete product.');
    }
  }
});

window.addEventListener('load', () => {
  fetchProducts();
  fetchOrders();
});
