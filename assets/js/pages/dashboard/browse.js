const marketListings = loadFromStorage('listings').filter((item) => !item.sold);

const searchInput = document.querySelector('#market-search');
const topSearchInput = document.querySelector('#top-search');
const sortButtons = document.querySelectorAll('.sort-btn');
const categoryButtons = document.querySelectorAll('.category-chips .chip');
const priceButtons = document.querySelectorAll('.price-chips .chip');
const swapSwitch = document.querySelector('.switch-btn');
const resultNumber = document.querySelector('#result-number');
const marketGrid = document.querySelector('.market-grid');
const marketTemplate = document.querySelector('#market-card');
const emptyState = document.querySelector('.empty-state');

const searchFromTopBar = new URLSearchParams(window.location.search).get('q');

let searchText = searchFromTopBar || '';
let chosenSort = 'newest';
let chosenCategory = 'All';
let chosenMax = 0;
let swapsOnly = false;

searchInput.value = searchText;
topSearchInput.value = searchText;

const matchesSearch = (item) => {
  const text = searchText.trim().toLowerCase();
  return item.title.toLowerCase().includes(text)
    || item.cat.toLowerCase().includes(text)
    || item.seller.toLowerCase().includes(text);
};

const sortResults = (results) => {
  if (chosenSort === 'low') {
    results.sort((a, b) => a.price - b.price);
  } else if (chosenSort === 'high') {
    results.sort((a, b) => b.price - a.price);
  } else {
    results.sort((a, b) => b.posted - a.posted);
  }
};

const showResults = () => {
  const results = marketListings
    .filter(matchesSearch)
    .filter((item) => chosenCategory === 'All' || item.cat === chosenCategory)
    .filter((item) => chosenMax === 0 || item.price < chosenMax)
    .filter((item) => !swapsOnly || item.swap);

  sortResults(results);

  marketGrid.innerHTML = '';
  results.forEach((item) => {
    marketGrid.append(makeListingCard(marketTemplate, item));
  });

  resultNumber.textContent = results.length === 1 ? '1 item' : `${results.length} items`;
  marketGrid.hidden = results.length === 0;
  emptyState.hidden = results.length > 0;
};

const pressButton = (buttons, chosenButton) => {
  buttons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button === chosenButton));
  });
};

sortButtons.forEach((button) => {
  button.addEventListener('click', () => {
    chosenSort = button.value;
    pressButton(sortButtons, button);
    showResults();
  });
});

categoryButtons.forEach((button) => {
  button.addEventListener('click', () => {
    chosenCategory = button.value;
    pressButton(categoryButtons, button);
    showResults();
  });
});

priceButtons.forEach((button) => {
  button.addEventListener('click', () => {
    chosenMax = Number(button.value);
    pressButton(priceButtons, button);
    showResults();
  });
});

searchInput.addEventListener('input', () => {
  searchText = searchInput.value;
  showResults();
});

document.querySelector('.market-search').addEventListener('submit', (event) => {
  event.preventDefault();
});

swapSwitch.addEventListener('click', () => {
  swapsOnly = !swapsOnly;
  swapSwitch.setAttribute('aria-checked', String(swapsOnly));
  showResults();
});

document.querySelector('.clear-filters').addEventListener('click', () => {
  searchText = '';
  chosenCategory = 'All';
  chosenMax = 0;
  swapsOnly = false;

  searchInput.value = '';
  swapSwitch.setAttribute('aria-checked', 'false');
  pressButton(categoryButtons, categoryButtons[0]);
  pressButton(priceButtons, priceButtons[0]);

  showResults();
  searchInput.focus();
});

showResults();
