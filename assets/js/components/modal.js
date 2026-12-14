// ========================================
// Listing details popup (issue #31)
// Any element with data-listing-id="3" opens the popup for listing 3.
// ========================================

// 1. Find the parts of the popup
const modal = document.querySelector('.modal');
const modalImg = document.querySelector('.modal-img');
const modalNoPhoto = document.querySelector('.modal-no-photo');
const modalMeta = document.querySelector('.modal-meta');
const modalTitle = document.querySelector('.modal-title');
const modalPrice = document.querySelector('.modal-price');
const modalCond = document.querySelector('.modal-cond');
const modalSwapTag = document.querySelector('.modal-swap-tag');
const modalDesc = document.querySelector('.modal-desc');
const modalInitials = document.querySelector('.modal-initials');
const modalSellerName = document.querySelector('.modal-seller-name');
const modalSellerSub = document.querySelector('.modal-seller-sub');
const modalWhere = document.querySelector('.modal-where-text');
const modalButtons = document.querySelector('.modal-info > .modal-actions');
const offerButton = document.querySelector('.modal-offer-btn');
const heartButton = document.querySelector('.modal-heart');
const closeButton = document.querySelector('.modal-close');
const offerForm = document.querySelector('.modal-offer');
const offerList = document.querySelector('.offer-list');
const cashInput = document.querySelector('#offer-cash');
const backButton = document.querySelector('.offer-back');
const sendButton = document.querySelector('.offer-send');

// 2. Remember which listing is open and which card opened it
let currentListing = null;
let openedFrom = null;

// 3. Fill the popup with one listing and open it
const openModal = (id, card) => {
  const listings = loadFromStorage('listings');
  currentListing = listings.find((item) => item.id === id);   // find() gives the listing with this id
  openedFrom = card;

  // Photo (some listings have no photo, then we show an icon)
  if (currentListing.image) {
    modalImg.src = '../' + LISTING_PHOTO_DIR + currentListing.image;
    modalImg.alt = currentListing.alt;
    modalImg.hidden = false;
    modalNoPhoto.hidden = true;
  } else {
    modalImg.hidden = true;
    modalNoPhoto.hidden = false;
  }

  // Texts
  modalMeta.textContent = `${currentListing.cat} · ${timeAgo(currentListing.posted)} · ${currentListing.views} views`;
  modalTitle.textContent = currentListing.title;
  modalPrice.textContent = formatPrice(currentListing.price);
  modalCond.textContent = currentListing.cond;
  modalDesc.textContent = currentListing.description;
  modalInitials.textContent = currentListing.sellerInitials;
  modalSellerName.textContent = currentListing.seller;
  modalSellerSub.textContent = `${currentListing.faculty} · ★ ${currentListing.rating}`;
  modalWhere.textContent = currentListing.where;

  // The swap tag and the "Offer a swap" button only show for swap items that aren't sold
  const canSwap = currentListing.swap && !currentListing.sold;
  modalSwapTag.hidden = !currentListing.swap;
  offerButton.hidden = !canSwap;

  // The heart: is this listing in the saved list?
  const saved = loadFromStorage('saved') || [];
  heartButton.setAttribute('aria-pressed', String(saved.includes(currentListing.id)));

  // Always start with the buttons, not the offer form
  showButtons();

  modal.showModal();     // opens the <dialog> and moves focus into it
  closeButton.focus();
};

// 4. Close the popup and give focus back to the card
const closeModal = () => {
  modal.close();
  if (openedFrom) openedFrom.focus();
};

// 5. Switch between the buttons and the offer form
const showButtons = () => {
  modalButtons.hidden = false;
  offerForm.hidden = true;
};

const showOfferForm = () => {
  // filter() keeps only your items that aren't sold
  const myListings = loadFromStorage('myListings');
  const myItems = myListings.filter((item) => item.status !== 'Sold');

  // One radio button with a label for each item. The first one is already chosen.
  offerList.innerHTML = '';
  myItems.forEach((item, index) => {
    offerList.innerHTML += `
      <label class="offer-option">
        <input type="radio" name="my-item" value="${item.id}" ${index === 0 ? 'checked' : ''}>
        <span class="offer-option-title">${item.title}</span>
        <span class="offer-option-price">${formatPrice(item.price)}</span>
      </label>`;
  });

  // No unsold items: show a short message instead of the radio buttons
  const nothingToOffer = myItems.length === 0;
  if (nothingToOffer) {
    offerList.innerHTML = '<p class="offer-none">All your items are sold, so there is nothing to offer yet. Post an item first.</p>';
  }

  cashInput.value = '';
  cashInput.closest('.field').hidden = nothingToOffer;
  sendButton.hidden = nothingToOffer;
  modalButtons.hidden = true;
  offerForm.hidden = false;

  if (nothingToOffer) {
    backButton.focus();
  } else {
    offerList.querySelector('input').focus();
  }
};

// 6. Send the swap offer
const sendOffer = (event) => {
  event.preventDefault();   // stop the form from reloading the page

  // Which of your items is chosen?
  const chosenId = Number(offerForm.querySelector('input[name="my-item"]:checked').value);
  const myItem = loadFromStorage('myListings').find((item) => item.id === chosenId);

  // Number() turns the text in the cash box into a number (empty box = 0)
  const cash = Number(cashInput.value);

  // The new offer, in the same shape as the sample swap offers
  const offer = {
    id: Date.now(),
    direction: 'sent',
    from: currentListing.seller,
    initials: currentListing.sellerInitials,
    theirItem: currentListing.title,
    theirIcon: 'package',
    cash: cash > 0 ? `+ €${cash} from you` : '',
    yourItem: myItem.title,
    yourIcon: myItem.icon,
    status: 'Waiting',
    when: 'Just now',
    note: ''
  };

  // Add it to the swap offers in localStorage
  const offers = loadFromStorage('swapOffers');
  offers.unshift(offer);                      // unshift() puts it first in the list
  saveToStorage('swapOffers', offers);

  // Save the message, so the Swaps page shows it after it opens
  saveToStorage('toastAfterLoad', `Swap offer sent to ${currentListing.seller}`);

  modal.close();
  window.location.href = 'swaps.html?tab=sent';   // open Swaps on the Sent tab
};

// 7. Save or unsave the listing with the heart
const toggleSaved = () => {
  let saved = loadFromStorage('saved') || [];

  if (saved.includes(currentListing.id)) {
    saved = saved.filter((id) => id !== currentListing.id);   // remove it
    heartButton.setAttribute('aria-pressed', 'false');
  } else {
    saved.push(currentListing.id);                             // add it
    heartButton.setAttribute('aria-pressed', 'true');
  }

  saveToStorage('saved', saved);

  // Keep the heart on the card the same as the heart in the popup
  const cardHeart = openedFrom ? openedFrom.closest('.listing')?.querySelector('.fav') : null;
  if (cardHeart) {
    cardHeart.setAttribute('aria-pressed', heartButton.getAttribute('aria-pressed'));
  }
};

// 8. Events
// Only when the page has the popup (pages without it skip all of this)
if (modal) {
  // Clicking any card with data-listing-id opens the popup
  document.addEventListener('click', (event) => {
    const card = event.target.closest('[data-listing-id]');
    if (!card) return;

    event.preventDefault();   // if the card is a link, don't leave the page
    openModal(Number(card.dataset.listingId), card);
  });

  closeButton.addEventListener('click', closeModal);
  offerButton.addEventListener('click', showOfferForm);
  backButton.addEventListener('click', () => {
    showButtons();
    offerButton.focus();
  });
  heartButton.addEventListener('click', toggleSaved);
  offerForm.addEventListener('submit', sendOffer);

  // A click on the dark background closes it (the backdrop counts as the <dialog> itself)
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  // Escape closes it
  modal.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();   // we close it ourselves, so focus goes back to the card
      closeModal();
    }
  });
}
