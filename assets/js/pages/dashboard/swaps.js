const receivedCount = document.querySelector('.swap-tab-count');
const offerGrid = document.querySelector('.offer-grid');
const offerEmpty = document.querySelector('.offer-empty');
const offerTemplate = document.querySelector('#offer-card');
const sidebarCount = document.querySelector('.nav-count');

const tabNames = ['received', 'sent', 'history'];
const tabFromUrl = new URLSearchParams(window.location.search).get('tab');
let currentTab = tabNames.includes(tabFromUrl) ? tabFromUrl : 'received';

const isOpen = (offer) => offer.status === 'Pending' || offer.status === 'Waiting';

const tabFilters = {
  received: (offer) => offer.direction === 'received' && isOpen(offer),
  sent: (offer) => offer.direction === 'sent' && isOpen(offer),
  history: (offer) => !isOpen(offer)
};

const changeStatus = (id, status, message) => {
  const offers = loadFromStorage('swapOffers').map((offer) => offer.id === id ? { ...offer, status: status } : offer);
  saveToStorage('swapOffers', offers);
  showOffers();
  showToast(message);
  $(`.swap-tab[data-tab="${currentTab}"]`).trigger('focus');
};

const buildCard = (offer) => {
  const card = offerTemplate.content.cloneNode(true);
  const received = offer.direction === 'received';

  card.querySelector('.offer-initials').textContent = offer.initials;
  card.querySelector('.offer-title').textContent = received ? `${offer.from} sent you an offer` : `Your offer to ${offer.from}`;
  card.querySelector('.offer-when').textContent = offer.when;

  const status = card.querySelector('.offer-status');
  status.textContent = offer.status;
  status.classList.add(`offer-status-${offer.status.toLowerCase()}`);

  card.querySelector('.offer-give-icon').className = `icon-${offer.yourIcon}`;
  card.querySelector('.offer-give').textContent = offer.yourItem;
  card.querySelector('.offer-get-icon').className = `icon-${offer.theirIcon}`;
  card.querySelector('.offer-get').textContent = offer.theirItem;

  const cash = card.querySelector('.offer-cash');
  cash.textContent = offer.cash;
  cash.hidden = !offer.cash;

  const note = card.querySelector('.offer-note');
  note.textContent = `“${offer.note}”`;
  note.hidden = !offer.note;

  const canAnswer = received && offer.status === 'Pending';
  const canCancel = !received && offer.status === 'Waiting';
  card.querySelector('.offer-decline').hidden = !canAnswer;
  card.querySelector('.offer-accept').hidden = !canAnswer;
  card.querySelector('.offer-cancel').hidden = !canCancel;
  card.querySelector('.offer-actions').hidden = !canAnswer && !canCancel;

  card.querySelector('.offer-accept').addEventListener('click', () => {
    changeStatus(offer.id, 'Accepted', `Swap accepted — pick a meeting spot with ${offer.from}`);
  });

  card.querySelector('.offer-decline').addEventListener('click', () => {
    changeStatus(offer.id, 'Declined', `Offer from ${offer.from} declined`);
  });

  card.querySelector('.offer-cancel').addEventListener('click', () => {
    changeStatus(offer.id, 'Cancelled', `Offer to ${offer.from} cancelled`);
  });

  return card;
};

const updateCounts = (offers) => {
  const waiting = offers.filter(tabFilters.received).length;
  receivedCount.textContent = waiting > 0 ? `(${waiting})` : '';
  sidebarCount.textContent = waiting;
  sidebarCount.hidden = waiting === 0;
};

const showOffers = () => {
  const offers = loadFromStorage('swapOffers');
  const shown = offers.filter(tabFilters[currentTab]);

  offerGrid.replaceChildren(...shown.map(buildCard));
  offerEmpty.hidden = shown.length > 0;

  $('.swap-tab').each(function () {
    $(this).attr('aria-pressed', String($(this).data('tab') === currentTab));
  });

  updateCounts(offers);
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

$('.swap-tab').on('click', function () {
  currentTab = $(this).data('tab');
  showOffers();

  if (!reduceMotion) {
    $('.offer-grid, .offer-empty').hide().fadeIn(250);
  }
});

showOffers();
