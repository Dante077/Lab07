import { initCart, addToCart, formatPrice } from './cart.js';

const search = document.querySelector('#search');
const sort = document.querySelector('#sort');
const categories = document.querySelector('#categories');
const reset = document.querySelector('#reset');
const list = document.querySelector('#product-list');
const template = document.querySelector('#product-template');
const count = document.querySelector('#result-count');
const errorBox = document.querySelector('#load-error');

let products = [];
let categoryId = 0; // Ноль означает «Вся техника».

function createCard(product) {
  const card = template.content.firstElementChild.cloneNode(true);
  const image = card.querySelector('img');
  image.src = 'products/' + product.image;
  image.alt = product.name;
  card.querySelector('.category').textContent = product.category;
  card.querySelector('h3').textContent = product.name;
  card.querySelector('.description').textContent = product.description;
  card.querySelector('.price').textContent = formatPrice(product.price);

  const button = card.querySelector('button');
  button.setAttribute('aria-label', 'Добавить в корзину ' + product.name);
  button.addEventListener('click', () => addToCart(product));
  return card;
}

function updateCatalog() {
  const query = search.value.trim().toLowerCase();

  // filter создаёт новый массив, поэтому исходный порядок товаров сохраняется.
  const visible = products.filter(product => {
    const matchesName = product.name.toLowerCase().includes(query);
    const matchesCategory = categoryId === 0 || product.category_id === categoryId;
    return matchesName && matchesCategory;
  });

  if (sort.value === 'price-up') {
    visible.sort((a, b) => a.price - b.price);
  } else if (sort.value === 'price-down') {
    visible.sort((a, b) => b.price - a.price);
  } else if (sort.value === 'name') {
    visible.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  }

  list.replaceChildren();
  for (const product of visible) {
    list.append(createCard(product));
  }

  for (const button of categories.children) {
    button.setAttribute('aria-pressed', Number(button.value) === categoryId);
  }

  const forms = { one: 'товар', few: 'товара', many: 'товаров' };
  const form = new Intl.PluralRules('ru').select(visible.length);
  count.textContent = visible.length + ' ' + forms[form];
  reset.hidden = !search.value && categoryId === 0 && sort.value === 'default';
  document.querySelector('#no-results').hidden = visible.length !== 0;
}

function createCategories(items) {
  categories.replaceChildren();
  const all = { id: 0, name: 'Вся техника' };
  for (const category of [all, ...items]) {
    const button = document.createElement('button');
    button.textContent = category.name;
    button.value = category.id;
    button.addEventListener('click', () => {
      categoryId = category.id;
      updateCatalog();
    });
    categories.append(button);
  }
}

// Первые три товара из базы показываем на главном баннере.
function initSlides() {
  const slides = products.slice(0, 3);
  if (slides.length === 0) return;

  const image = document.querySelector('#featured-image');
  const caption = document.querySelector('#featured-name');
  let index = 0;

  function showSlide(step) {
    index += step;
    if (index < 0) index = slides.length - 1;
    if (index === slides.length) index = 0;
    image.src = 'products/' + slides[index].image;
    image.alt = slides[index].name;
    caption.textContent = slides[index].name;
  }

  const prev = document.querySelector('#prev');
  const next = document.querySelector('#next');
  prev.hidden = next.hidden = slides.length === 1;
  prev.addEventListener('click', () => showSlide(-1));
  next.addEventListener('click', () => showSlide(1));
  showSlide(0);
  document.querySelector('#slides').hidden = false;
}

async function loadCatalog() {
  errorBox.hidden = true;
  count.textContent = 'Загрузка…';
  search.disabled = sort.disabled = true;

  try {
    const response = await fetch('/api/catalog');
    if (!response.ok) throw new Error('Ошибка HTTP ' + response.status);
    const data = await response.json();
    products = data.products;
    createCategories(data.categories);
    initSlides();
    initCart(products);
    updateCatalog();
    search.disabled = sort.disabled = false;
  } catch (error) {
    console.error(error);
    count.textContent = '';
    errorBox.hidden = false;
  }
}

search.addEventListener('input', updateCatalog);
sort.addEventListener('change', updateCatalog);
reset.addEventListener('click', () => {
  search.value = '';
  sort.value = 'default';
  categoryId = 0;
  updateCatalog();
  search.focus();
});
document.querySelector('#retry').addEventListener('click', loadCatalog);

loadCatalog();
