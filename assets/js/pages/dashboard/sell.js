const CATEGORY_ICONS = {
  Books: 'book-open',
  Notes: 'notebook-text',
  Electronics: 'laptop',
  Furniture: 'armchair',
  'Dorm essentials': 'lamp-desk',
  Clothing: 'shirt',
  Sports: 'bike',
};

const form = document.querySelector('.sell-form');
const titleInput = document.querySelector('#sell-title');
const priceInput = document.querySelector('#sell-price');
const photoInput = document.querySelector('#sell-photos');
const photoSlots = document.querySelectorAll('.photo-slot');
const choiceGroups = document.querySelectorAll('[data-choice]');
const swapSwitch = document.querySelector('.swap-row .switch-btn');
const preview = document.querySelector('.sell-preview');
const previewIcon = preview.querySelector('.listing-no-photo');
const previewTrack = preview.querySelector('.preview-track');
const previewDots = preview.querySelector('.preview-dots');
const previewArrows = preview.querySelectorAll('.preview-arrow');
const slideTemplate = document.querySelector('#preview-slide');
const dotTemplate = document.querySelector('#preview-dot');
const startChoices = [...form.querySelectorAll('[aria-pressed="true"]')];
const MAX_PHOTOS = 3;

let photoUrls = [];
let slideIndex = 0;

const chosen = (name) => form.querySelector(`[data-choice="${name}"] [aria-pressed="true"]`).value;
const isSwapOn = () => swapSwitch.getAttribute('aria-checked') === 'true';

const setPreviewText = (selector, text) => {
  preview.querySelector(selector).textContent = text;
};

const updatePreview = () => {
  const price = priceInput.value.trim();

  setPreviewText('.listing-cat', chosen('cat'));
  setPreviewText('.listing-title', titleInput.value.trim() || 'Your item title');
  setPreviewText('.badge-cond', chosen('cond'));
  setPreviewText('.listing-price', priceError(price) ? '€ —' : formatPrice(Number(price)));
  setPreviewText('.listing-where', chosen('where'));
  preview.querySelector('.badge-swap').hidden = !isSwapOn();
  previewIcon.className = `icon-${CATEGORY_ICONS[chosen('cat')]} listing-no-photo`;
};

const showError = (input, message) => {
  const field = input.closest('.field');
  const error = field.querySelector('.msg-error');

  field.classList.toggle('is-error', message !== '');
  input.setAttribute('aria-invalid', String(message !== ''));
  error.querySelector('span').textContent = message;
  error.hidden = message === '';
};

const errorFor = (input) => (input === titleInput ? listingTitleError : priceError)(input.value.trim());

const choose = (group, button) => {
  group.querySelectorAll('button').forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
};

const showSlide = () => {
  previewTrack.style.setProperty('--slide', slideIndex);
  [...previewDots.children].forEach((dot, index) => dot.setAttribute('aria-current', String(index === slideIndex)));
};

const moveSlide = (step) => {
  slideIndex = (slideIndex + step + photoUrls.length) % photoUrls.length;
  showSlide();
};

const showPreviewPhotos = () => {
  const severalPhotos = photoUrls.length > 1;
  slideIndex = Math.min(slideIndex, Math.max(photoUrls.length - 1, 0));

  previewTrack.replaceChildren(...photoUrls.map((url, index) => {
    const img = slideTemplate.content.firstElementChild.cloneNode(true);
    img.src = url;
    img.alt = `Preview of your photo ${index + 1}`;
    return img;
  }));

  previewDots.replaceChildren(...photoUrls.map((url, index) => {
    const dot = dotTemplate.content.firstElementChild.cloneNode(true);
    dot.setAttribute('aria-label', `Show photo ${index + 1}`);
    return dot;
  }));

  previewTrack.hidden = photoUrls.length === 0;
  previewIcon.hidden = photoUrls.length > 0;
  previewDots.hidden = !severalPhotos;
  previewArrows.forEach((arrow) => {
    arrow.hidden = !severalPhotos;
  });
  showSlide();
};

const showPhotos = () => {
  photoSlots.forEach((slot, index) => {
    const img = slot.querySelector('img');
    img.hidden = !photoUrls[index];
    slot.querySelector('.photo-remove').hidden = !photoUrls[index];
    if (photoUrls[index]) img.src = photoUrls[index];
  });
  photoInput.disabled = photoUrls.length === MAX_PHOTOS;
  showPreviewPhotos();
};

const removePhoto = (index) => {
  URL.revokeObjectURL(photoUrls[index]);
  photoUrls = photoUrls.filter((url, position) => position !== index);
  showPhotos();
};

const clearForm = () => {
  form.reset();
  choiceGroups.forEach((group) => choose(group, startChoices.find((option) => group.contains(option))));
  swapSwitch.setAttribute('aria-checked', 'true');
  showError(titleInput, '');
  showError(priceInput, '');
  photoUrls.forEach((url) => URL.revokeObjectURL(url));
  photoUrls = [];
  showPhotos();
  updatePreview();
};

[titleInput, priceInput].forEach((input) => {
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') showError(input, errorFor(input));
    updatePreview();
  });
});

choiceGroups.forEach((group) => {
  group.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    choose(group, button);
    updatePreview();
  });
});

swapSwitch.addEventListener('click', () => {
  swapSwitch.setAttribute('aria-checked', String(!isSwapOn()));
  updatePreview();
});

// photos are only shown, never saved: big images would fill the browser's storage
photoInput.addEventListener('change', () => {
  const files = [...photoInput.files];
  const room = MAX_PHOTOS - photoUrls.length;

  if (files.length > room) showToast(`You can add up to ${MAX_PHOTOS} photos`);
  photoUrls = [...photoUrls, ...files.slice(0, room).map((file) => URL.createObjectURL(file))];
  photoInput.value = '';
  showPhotos();
});

photoSlots.forEach((slot, index) => {
  slot.querySelector('.photo-remove').addEventListener('click', () => {
    removePhoto(index);
    photoInput.focus();
  });
});

preview.querySelector('.preview-prev').addEventListener('click', () => moveSlide(-1));
preview.querySelector('.preview-next').addEventListener('click', () => moveSlide(1));

previewDots.addEventListener('click', (event) => {
  const dot = event.target.closest('.preview-dot');
  if (!dot) return;
  slideIndex = [...previewDots.children].indexOf(dot);
  showSlide();
});

document.querySelector('.sell-clear').addEventListener('click', () => {
  clearForm();
  titleInput.focus();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const price = priceInput.value.trim();
  const titleMessage = listingTitleError(title);
  const priceMessage = priceError(price);

  showError(titleInput, titleMessage);
  showError(priceInput, priceMessage);
  if (titleMessage || priceMessage) {
    (titleMessage ? titleInput : priceInput).focus();
    return;
  }

  const myListings = loadUserData('myListings');
  myListings.unshift({
    id: Date.now(),
    title,
    price: Number(price),
    cond: chosen('cond'),
    cat: chosen('cat'),
    icon: CATEGORY_ICONS[chosen('cat')],
    status: 'Active',
    views: 0,
    saves: 0,
    posted: Date.now(),
  });
  saveUserData('myListings', myListings);
  saveToStorage('toastAfterLoad', 'Your listing is live on CampusSwap');

  clearForm();
  window.location.href = 'my-listings.html';
});

updatePreview();
