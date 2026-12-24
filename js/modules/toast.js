let toastTimer = null;

export const showToast = (message = 'Copied to clipboard!') => {
  const toastElement = document.querySelector('#toast');
  if (!toastElement) return;

  const messageEl = toastElement.querySelector('.toast-message');
  if (messageEl) messageEl.textContent = message;

  toastElement.removeAttribute('aria-hidden');
  toastElement.classList.add('is-visible');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastElement.classList.remove('is-visible');
    toastElement.setAttribute('aria-hidden', 'true');
  }, 2800);
};
