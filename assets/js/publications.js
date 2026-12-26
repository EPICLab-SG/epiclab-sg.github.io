(() => {
  const search = document.querySelector('.paper-search');
  const input = search.querySelector('input');
  const status = document.querySelector('.paper-results [role="status"]');
  const clear = document.querySelector('.paper-results button');

  // Keep author names searchable with or without accents.
  const normalise = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const groups = Array.from(document.querySelectorAll('.publication-category'), section => {
    const jump = document.querySelector('.publication-jumps a[href="#' + section.id + '"]');
    const papers = Array.from(section.querySelectorAll('.publication'), article => ({
      article, text: normalise(article.querySelector('.paper-copy').textContent)
    }));
    return {section, jump, papers};
  });

  function filter() {
    const query = normalise(input.value.trim());
    const terms = query.split(/\s+/);
    let total = 0;
    for (const {section, jump, papers} of groups) {
      let matches = 0;
      for (const {article, text} of papers) {
        article.hidden = !terms.every(term => text.includes(term));
        if (!article.hidden) matches++;
      }
      total += matches;
      section.hidden = matches === 0;
      jump.querySelector('span').textContent = matches;
      if (matches) {
        jump.href = '#' + section.id;
        jump.removeAttribute('aria-disabled');
      } else {
        jump.removeAttribute('href');
        jump.setAttribute('aria-disabled', 'true');
      }
    }
    status.textContent = query ? (total === 1 ? '1 result' : total + ' results') : '';
    clear.hidden = !query;
  }

  input.addEventListener('input', filter);
  clear.addEventListener('click', () => {
    input.value = '';
    filter();
    input.focus();
  });
  search.hidden = false;
  filter();
})();
