let myListings = loadFromStorage('myListings');
let currentFilter = 'all';

const listEl = document.querySelector('.my-listing-list');
const emptyState = document.querySelector('.empty-state');
const tabs = document.querySelectorAll('.listing-tab');

const getFiltered = () => {
  if (currentFilter === 'all') return myListings;
  return myListings.filter((item) => item.status.toLowerCase() === currentFilter);
};

const renderRows = () => {
  const filtered = getFiltered();
  listEl.innerHTML = '';

  filtered.forEach((item) => {
    const soldBtn = item.status !== 'Sold'
      ? `<button class="btn btn-s btn-sm" type="button" data-action="sold" data-id="${item.id}" aria-label="Mark ${item.title} as sold">Mark as sold</button>`
      : '';
    const relistBtn = item.status !== 'Active'
      ? `<button class="btn btn-s btn-sm" type="button" data-action="relist" data-id="${item.id}" aria-label="Relist ${item.title}">Relist</button>`
      : '';

    listEl.innerHTML += `
      <li class="my-listing-row">
        <span class="icon-box row-thumb"><i class="icon-${item.icon}" aria-hidden="true"></i></span>
        <span class="my-listing-info">
          <strong class="my-listing-title">${item.title}</strong>
          <span class="my-listing-meta">${item.cat} · ${item.cond} · ${timeAgo(item.posted)}</span>
        </span>
        <span class="my-listing-stats">
          <span class="my-listing-stat"><i class="icon-eye" aria-hidden="true"></i>${item.views}</span>
          <span class="my-listing-stat"><i class="icon-heart" aria-hidden="true"></i>${item.saves}</span>
        </span>
        <span class="pill pill-${item.status.toLowerCase()}">${item.status}</span>
        <strong class="my-listing-price">${formatPrice(item.price)}</strong>
        <div class="my-listing-actions">
          ${soldBtn}
          ${relistBtn}
          <button class="btn btn-ghost btn-sm" type="button" data-action="remove" data-id="${item.id}" aria-label="Remove ${item.title}">Remove</button>
        </div>
      </li>`;
  });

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
    showToast('Listing marked as sold.');
  } else if (action === 'relist') {
    myListings = myListings.map((item) => item.id === id ? { ...item, status: 'Active' } : item);
    saveToStorage('myListings', myListings);
    showToast('Listing is active again.');
  } else if (action === 'remove') {
    myListings = myListings.filter((item) => item.id !== id);
    saveToStorage('myListings', myListings);
    showToast('Listing removed.');
  }

  renderRows();
});

renderRows();
