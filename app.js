const PRODUCTS = [
  { id: 1, name: 'Cotton T-shirt', category: 'Men', price: 499, icon: '👕', color: '#dbeafe' },
  { id: 2, name: 'Slim Fit Jeans', category: 'Men', price: 1299, icon: '👖', color: '#e0e7ff' },
  { id: 3, name: 'Formal Shirt', category: 'Men', price: 899, icon: '👔', color: '#f1f5f9' },
  { id: 4, name: 'Summer Dress', category: 'Women', price: 1199, icon: '👗', color: '#fce7f3' },
  { id: 5, name: 'Casual Top', category: 'Women', price: 649, icon: '👚', color: '#fef3c7' },
  { id: 6, name: 'Winter Coat', category: 'Women', price: 2499, icon: '🧥', color: '#ede9fe' },
  { id: 7, name: 'Kids T-shirt', category: 'Kids', price: 349, icon: '👕', color: '#dcfce7' },
  { id: 8, name: 'Kids Shorts', category: 'Kids', price: 399, icon: '🩳', color: '#ffedd5' },
];
const KEY = 'thread-corner-cart';
const $ = (id) => document.getElementById(id);
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

let cart = load(); // { productId: quantity }

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
  catch { return {}; }
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, onClick, label) {
  const b = el('button', text);
  b.onclick = onClick;
  if (label) b.setAttribute('aria-label', label);
  return b;
}

function change(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  localStorage.setItem(KEY, JSON.stringify(cart));
  renderCart();
}

function renderProducts() {
  const query = $('search').value.trim().toLowerCase();
  const category = $('category').value;
  const sort = $('sort').value;
  const list = PRODUCTS.filter((p) => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(query));
  if (sort) list.sort((a, b) => (sort === 'low' ? a.price - b.price : b.price - a.price));

  $('products').replaceChildren(...(list.length ? list.map((p) => {
    const card = el('article', '', 'product');
    const art = el('div', p.icon, 'art');
    art.style.background = p.color;
    art.setAttribute('aria-hidden', 'true');
    card.append(art, el('h2', p.name), el('div', `${p.category} · ${rupees(p.price)}`), button('Add to cart', () => change(p.id, 1)));
    return card;
  }) : [el('p', 'No products found.')]));
}

function renderCart() {
  const lines = PRODUCTS.filter((p) => cart[p.id]);
  $('count').textContent = lines.reduce((sum, p) => sum + cart[p.id], 0);
  $('total').textContent = `Total: ${rupees(lines.reduce((sum, p) => sum + p.price * cart[p.id], 0))}`;
  $('checkout').disabled = !lines.length;
  $('items').replaceChildren(...(lines.length ? lines.map((p) => {
    const li = document.createElement('li');
    li.append(
      el('span', `${p.name} × ${cart[p.id]}`),
      button('−', () => change(p.id, -1), `Remove one ${p.name}`),
      button('+', () => change(p.id, 1), `Add one ${p.name}`),
    );
    return li;
  }) : [el('li', 'Your cart is empty.')]));
}

$('openCart').onclick = () => $('cart').showModal();
$('close').onclick = () => $('cart').close();
$('checkout').onclick = () => {
  cart = {};
  localStorage.removeItem(KEY);
  renderCart();
  alert('Demo order placed. No payment was taken.');
};
$('search').oninput = renderProducts;
$('category').onchange = renderProducts;
$('sort').onchange = renderProducts;
renderProducts();
renderCart();
