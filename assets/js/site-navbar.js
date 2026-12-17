(() => {
  const header = document.querySelector('.fv-site-header');
  if (!header) return;
  const dialog = header.querySelector('.fv-site-drawer');
  const toggle = header.querySelector('.fv-site-toggle');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  header.classList.add('fv-nav-ready');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    dialog.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('fv-site-menu-open');
  });
  const close = () => dialog.close();
  dialog.querySelector('.fv-site-close').addEventListener('click', close);
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) close();
    if (event.target.closest('a')) close();
  });
  dialog.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('fv-site-menu-open');
    if (window.innerWidth < 992) toggle.focus();
  });
  window.matchMedia('(min-width: 992px)').addEventListener('change', event => {
    if (event.matches && dialog.open) close();
  });
})();
