(() => {
  const header = document.querySelector('.fv-site-header');
  if (!header) return;
  const desktop = window.matchMedia('(min-width: 992px)');
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const items = [...header.querySelectorAll('.fv-discover-item')];
  let timer;
  const collapse = except => {
    clearTimeout(timer);
    items.forEach(item => { if (item !== except) item.open = false; });
  };
  items.forEach(item => {
    item.querySelector('summary').addEventListener('click', () => collapse(item));
    item.addEventListener('pointerenter', event => {
      if (!desktop.matches || !hover.matches || event.pointerType !== 'mouse') return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!header.querySelector('.fv-discover-panel :focus')) {
          collapse(item);
          item.open = true;
        }
      }, 180);
    });
    item.addEventListener('pointerleave', () => {
      clearTimeout(timer);
      if (desktop.matches && !item.matches(':focus-within')) timer = setTimeout(collapse, 220);
    });
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.fv-discover-item')) collapse();
  });
  document.addEventListener('focusin', event => {
    if (desktop.matches) collapse(event.target.closest('.fv-discover-item'));
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    clearTimeout(timer);
    const active = items.find(item => item.open);
    if (!active) return;
    event.preventDefault();
    collapse();
    active.querySelector('summary').focus();
  });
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
    collapse();
    toggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('fv-site-menu-open');
    if (window.innerWidth < 992) toggle.focus();
  });
  desktop.addEventListener('change', event => {
    collapse();
    if (event.matches && dialog.open) close();
  });
})();
