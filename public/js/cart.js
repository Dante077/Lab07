const cart = document.querySelector('#cart');
const items = document.querySelector('#cart-items');
const template = document.querySelector('#item-template');
const clearButton = document.querySelector('#clear-cart');
const closeButton = document.querySelector('#close-cart');
const message = document.querySelector('#message');

let products = [];
let quantities = {};
let messageTimer;

export function formatPrice(price) {
  return price.toLocaleString('ru-RU') + ' ₽';
}

export function initCart(catalog) {
  products = catalog;
  // Храним только номера товаров и количество. Цены всегда берём из каталога.
  try {
    const saved = JSON.parse(localStorage.getItem('fokus-cart'));
    if (saved && typeof saved === 'object') quantities = saved;
  } catch {
    quantities = {};
  }
  renderCart();
}

function changeQuantity(id, quantity) {
  if (quantity > 0) {
    quantities[id] = quantity;
  } else {
    delete quantities[id];
  }
  renderCart();
}

export function addToCart(product) {
  const quantity = quantities[product.id] || 0;
  changeQuantity(product.id, quantity + 1);
  message.textContent = product.name + ' добавлен в корзину';
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => {
    message.textContent = '';
  }, 2200);
}

function createItem(product, quantity) {
  const row = template.content.firstElementChild.cloneNode(true);
  row.querySelector('img').src = 'products/' + product.image;
  row.querySelector('h3').textContent = product.name;
  row.querySelector('.unit-price').textContent = formatPrice(product.price) + ' за шт.';
  row.querySelector('.quantity span').textContent = quantity;
  row.querySelector('.item-sum').textContent = formatPrice(product.price * quantity);

  function setupButton(action, label, newQuantity) {
    const button = row.querySelector('.' + action);
    button.id = action + '-' + product.id;
    button.setAttribute('aria-label', label + ' ' + product.name);
    button.addEventListener('click', () => changeQuantity(product.id, newQuantity));
  }

  setupButton('minus', 'Уменьшить количество', quantity - 1);
  setupButton('plus', 'Увеличить количество', quantity + 1);
  setupButton('remove', 'Удалить', 0);
  return row;
}

function renderCart() {
  let total = 0;
  let count = 0;
  const focusedId = document.activeElement.id;
  items.replaceChildren();

  for (const product of products) {
    const quantity = quantities[product.id];
    if (!Number.isInteger(quantity) || quantity < 1) continue;
    items.append(createItem(product, quantity));
    total += product.price * quantity;
    count += quantity;
  }

  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#cart-total').textContent = formatPrice(total);
  document.querySelector('#cart-empty').hidden = count > 0;
  clearButton.disabled = count === 0;

  if (cart.open) {
    const button = document.getElementById(focusedId);
    if (button && !button.disabled) button.focus();
    else closeButton.focus();
  }

  try {
    localStorage.setItem('fokus-cart', JSON.stringify(quantities));
  } catch {
    // Если браузер запрещает запись, корзина работает до обновления страницы.
  }
}

document.querySelector('#open-cart').addEventListener('click', () => {
  message.textContent = '';
  cart.showModal();
});
closeButton.addEventListener('click', () => cart.close());
document.querySelector('#continue').addEventListener('click', () => cart.close());
clearButton.addEventListener('click', () => {
  quantities = {};
  renderCart();
});
