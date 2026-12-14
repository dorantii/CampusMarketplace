const savedListings = loadFromStorage('listings');
const savedGrid = document.querySelector('.saved-grid');
const savedTemplate = document.querySelector('#saved-card');
const savedLine = document.querySelector('.saved-line');
const emptyState = document.querySelector('.empty-state');

const showSaved = () => {
  const savedIds = getSavedIds();
  const savedItems = savedListings.filter((item) => savedIds.includes(item.id));

  savedGrid.innerHTML = '';
  savedItems.forEach((item) => {
    savedGrid.append(makeListingCard(savedTemplate, item, showSaved));
  });

  const countText = savedItems.length === 1 ? '1 saved item' : `${savedItems.length} saved items`;
  savedLine.textContent = `${countText} · We'll let you know when the price drops or an item sells.`;

  savedLine.hidden = savedItems.length === 0;
  savedGrid.hidden = savedItems.length === 0;
  emptyState.hidden = savedItems.length > 0;
};

showSaved();
