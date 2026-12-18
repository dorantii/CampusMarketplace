let myListings = loadFromStorage('myListings');
let currentFilter = 'all';

const listEl = document.querySelector('.my-listing-list');
const emptyState = document.querySelector('.empty-state');
const tabs = document.querySelectorAll('.listing-tab');

const getFiltered = () => {
  if (currentFilter === 'all') return myListings;
  return myListings.filter((item) => item.status.toLowerCase() === currentFilter);
};

const rowTemplate = document.querySelector('#my-listing-row');

const makeRow = (item) => {
  const row = rowTemplate.content.firstElementChild.cloneNode(true);
  const isSold = item.status === 'Sold';
  const statusBtn = row.querySelector('.my-listing-status');
  const removeBtn = row.querySelector('.my-listing-remove');

  row.querySelector('.row-thumb i').className = `icon-${item.icon}`;
  row.querySelector('.my-listing-title').textContent = item.title;
  row.querySelector('.my-listing-meta').textContent = `${item.cat} · ${item.cond} · ${timeAgo(item.posted)}`;
  row.querySelector('.my-listing-views').textContent = item.views;
  row.querySelector('.my-listing-saves').textContent = item.saves;
  row.querySelector('.pill').classList.add(`pill-${item.status.toLowerCase()}`);
  row.querySelector('.pill').textContent = item.status;
  row.querySelector('.my-listing-price').textContent = formatPrice(item.price);

  statusBtn.textContent = isSold ? 'Relist' : 'Mark as sold';
  statusBtn.dataset.action = isSold ? 'relist' : 'sold';
  statusBtn.dataset.id = item.id;
  removeBtn.dataset.action = 'remove';
  removeBtn.dataset.id = item.id;
  removeBtn.setAttribute('aria-label', `Remove ${item.title}`);

  return row;
};

const renderRows = () => {
  const filtered = getFiltered();
  listEl.replaceChildren(...filtered.map(makeRow));
  listEl.hidden = filtered.length === 0;
  emptyState.hidden = filtered.length > 0;
};

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-pressed', 'false'));
    tab.setAttribute('aria-pressed', 'true');
    currentFilter = tab.dataset.filter;
    renderRows();
  });
});

listEl.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === 'sold') {
    myListings = myListings.map((item) => item.id === id ? { ...item, status: 'Sold' } : item);
    saveToStorage('myListings', myListings);
    showToast('Marked as sold — nice one!');
  } else if (action === 'relist') {
    myListings = myListings.map((item) => item.id === id ? { ...item, status: 'Active' } : item);
    saveToStorage('myListings', myListings);
    showToast('Listing is live again');
  } else if (action === 'remove') {
    myListings = myListings.filter((item) => item.id !== id);
    saveToStorage('myListings', myListings);
    showToast('Listing removed');
  }

  renderRows();
});

renderRows();
