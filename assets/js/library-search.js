(() => {
  const modal = document.querySelector('#fv-find');
  const trigger = document.querySelector('.fv-find-open');
  const input = modal.querySelector('input');
  const results = modal.querySelector('.fv-find-results');
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f-]/g, '').toLowerCase();
  let groups, pending;
  async function loadIndex() {
    const response = await fetch(modal.dataset.index);
    if (!response.ok) throw new Error('Search index unavailable');
    const {tags, posts} = await response.json();
    const decoder = document.createElement('textarea');
    function decode(text) {
      decoder.innerHTML = text.replace(/</g, '&lt;');
      return decoder.value;
    }
    function prepare([title, url, excerpt = '', keywords = '']) {
      title = decode(title);
      excerpt = decode(excerpt);
      return {title, url, excerpt, name: normalize(title), text: normalize([title, keywords, excerpt].join(' '))};
    }
    return [['Tags', tags.map(prepare)], ['Posts', posts.map(prepare)]];
  }
  function render() {
    results.replaceChildren();
    results.scrollTop = 0;
    if (!groups) {
      if (modal.open) results.textContent = pending ? 'Loading search…' : 'Search could not load. Close and reopen to retry.';
      return;
    }
    const query = normalize(input.value.trim());
    if (!query) return;
    const words = query.split(/\s+/);
    const rank = item => item.name === query ? 0 : item.name.startsWith(query) ? 1 : item.name.includes(query) ? 2 : 3;
    for (const [label, items] of groups) {
      const matches = items.filter(item => words.every(word => item.text.includes(word)))
        .sort((a,b) => rank(a) - rank(b));
      if (!matches.length) continue;
      const heading = document.createElement('h2');
      heading.textContent = label;
      results.append(heading);
      for (const item of matches) {
        const link = document.createElement('a');
        link.href = item.url;
        link.textContent = (label === 'Tags' ? '#  ' : '') + item.title;
        if (item.excerpt) {
          const detail = document.createElement('small');
          detail.textContent = item.excerpt;
          link.append(detail);
        }
        results.append(link);
      }
    }
    if (!results.childElementCount) results.textContent = 'No matches. Try a form number or topic.';
  }
  function openSearch() {
    if (modal.open) return;
    document.querySelector('#fv-site-drawer[open]')?.close();
    document.querySelectorAll('.fv-site-nav details[open]').forEach(menu => menu.open = false);
    modal.showModal();
    input.focus();
    if (!groups && !pending) {
      pending = loadIndex()
        .then(index => { groups = index; })
        .catch(() => { groups = undefined; })
        .finally(() => {
          pending = null;
          if (modal.open) render();
        });
    }
    render();
  }
  trigger.hidden = false;
  if (/Mac|iPhone|iPad/.test(navigator.platform)) trigger.querySelector('kbd').textContent = 'âŒ˜ K';
  trigger.addEventListener('click', openSearch);
  input.addEventListener('input', render);
  modal.querySelector('button').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
  });
  modal.addEventListener('close', () => {
    input.value = '';
    render();
    if (location.hash === '#/search') history.replaceState(null, '', location.pathname + location.search);
  });
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch();
    }
  });
  modal.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Enter' && event.target === input) results.querySelector('a')?.click();
    if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const nodes = [input, ...results.querySelectorAll('a')];
    const step = event.key === 'ArrowDown' ? 1 : -1;
    nodes[(nodes.indexOf(event.target) + step + nodes.length) % nodes.length].focus();
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#/search') openSearch();
    else if (modal.open) modal.close();
  });
  if (location.hash === '#/search') openSearch();
})();
