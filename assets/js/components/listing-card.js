const getSavedIds = () => loadFromStorage('saved') || [];

const setText = (card, selector, text) => {
  const element = card.querySelector(selector);
  if (element) {
    element.textContent = text;
  }
};

const toggleSavedItem = (item, button) => {
  let savedIds = getSavedIds();

  if (savedIds.includes(item.id)) {
    savedIds = savedIds.filter((id) => id !== item.id);
    showToast(`Removed ${item.title} from Saved`);
  } else {
    savedIds.push(item.id);
    showToast(`Saved ${item.title}`);
  }

  saveToStorage('saved', savedIds);
  button.setAttribute('aria-pressed', String(savedIds.includes(item.id)));
};

const makeListingCard = (template, item, onSavedChange) => {
  const card = template.content.cloneNode(true);
  const photo = card.querySelector('.listing-photo');
  const noPhoto = card.querySelector('.listing-no-photo');
  const link = card.querySelector('.listing-link');
  const heart = card.querySelector('.fav');
  const swapBadge = card.querySelector('.badge-swap');

  if (item.image) {
    photo.src = '../' + LISTING_PHOTO_DIR + item.image;
    photo.alt = item.alt;
    noPhoto.remove();
  } else {
    photo.remove();
  }

  link.textContent = item.title;
  link.href = `../listing.html?id=${item.id}`;
  link.setAttribute('data-listing-id', item.id);

  setText(card, '.listing-cat', item.cat);
  setText(card, '.listing-time', timeAgo(item.posted));
  setText(card, '.listing-where', item.where);
  setText(card, '.badge-cond', item.cond);
  setText(card, '.listing-price', formatPrice(item.price));
  setText(card, '.listing-seller-initials', item.sellerInitials);
  setText(card, '.listing-seller-name', item.seller);

  if (swapBadge && !item.swap) {
    swapBadge.remove();
  }

  heart.setAttribute('aria-label', `Save ${item.title}`);
  heart.setAttribute('aria-pressed', String(getSavedIds().includes(item.id)));
  heart.addEventListener('click', () => {
    toggleSavedItem(item, heart);
    if (onSavedChange) {
      onSavedChange();
    }
  });

  return card;
};
