const allListings = loadFromStorage('listings');
const myListings = loadFromStorage('myListings');
const swapOffers = loadFromStorage('swapOffers');

const activeListings = myListings.filter((item) => item.status === 'Active');
const offersWaiting = swapOffers.filter((offer) => offer.direction === 'received' && offer.status === 'Pending');

const firstName = STUDENT.name.split(' ')[0];
document.querySelector('#welcome-title').textContent = `Welcome back, ${firstName}`;

let welcomeLine = 'No swap offers are waiting for you right now.';
if (offersWaiting.length === 1) {
  welcomeLine = 'You have 1 swap offer waiting for your answer.';
} else if (offersWaiting.length > 1) {
  welcomeLine = `You have ${offersWaiting.length} swap offers waiting for your answer.`;
}
document.querySelector('.welcome-line').textContent = welcomeLine;

document.querySelector('#stat-active').textContent = activeListings.length;
document.querySelector('#note-active').textContent = `${myListings.length} total`;
document.querySelector('#stat-earned').textContent = formatPrice(STUDENT.earnedThisSemester);
document.querySelector('#note-earned').textContent = `${STUDENT.salesThisSemester} sales`;
document.querySelector('#stat-offers').textContent = offersWaiting.length;

const pickedGrid = document.querySelector('.picked-grid');
const pickedTemplate = document.querySelector('#picked-card');
const pickedListings = allListings.filter((item) => !item.sold).slice(0, 4);

pickedListings.forEach((item) => {
  pickedGrid.append(makeListingCard(pickedTemplate, item));
});

const offerRows = document.querySelector('.offer-rows');

offersWaiting.forEach((offer) => {
  offerRows.innerHTML += `
    <li class="offer-row">
      <span class="avatar">${offer.initials}</span>
      <span class="row-text">
        <span><strong>${offer.from}</strong> wants your ${offer.yourItem}</span>
        <span class="row-sub">Offers ${offer.theirItem} ${offer.cash}</span>
      </span>
    </li>`;
});

document.querySelector('.offers-empty').hidden = offersWaiting.length > 0;

const activityRows = document.querySelector('.activity-rows');

ACTIVITY.forEach((item) => {
  activityRows.innerHTML += `
    <li>
      <a class="row" href="${item.href}">
        <span class="icon-box"><i class="icon-${item.icon}" aria-hidden="true"></i></span>
        <span class="row-text">
          <span>${item.text}</span>
          <span class="row-sub">${item.time}</span>
        </span>
      </a>
    </li>`;
});

const myRows = document.querySelector('.my-rows');

myListings.slice(0, 3).forEach((item) => {
  myRows.innerHTML += `
    <li class="row">
      <span class="icon-box row-thumb"><i class="icon-${item.icon}" aria-hidden="true"></i></span>
      <span class="row-text">
        <strong>${item.title}</strong>
        <span class="row-sub">${item.views} views · ${item.saves} saves</span>
      </span>
      <span class="pill pill-${item.status.toLowerCase()}">${item.status}</span>
      <strong class="row-price">${formatPrice(item.price)}</strong>
    </li>`;
});
