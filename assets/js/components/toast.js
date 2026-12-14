const toastRegion = document.querySelector('.toast-region');
const toastTemplate = document.querySelector('#toast-template');
let toastTimer;

const showToast = (text) => {
  clearTimeout(toastTimer);
  const toast = toastTemplate.content.cloneNode(true);
  toast.querySelector('.toast-text').textContent = text;
  toastRegion.replaceChildren(toast);
  toastTimer = setTimeout(() => toastRegion.replaceChildren(), 2800);
};

// A message saved by another page before it moved here (for example "Swap offer sent to Elias B."):
// show it once, then forget it
const messageAfterLoad = loadFromStorage('toastAfterLoad');

if (messageAfterLoad) {
  showToast(messageAfterLoad);
  removeFromStorage('toastAfterLoad');
}
