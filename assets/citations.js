(() => {
  const chart = document.getElementById('citation-chart');
  if (!chart) return;

  const spanish = document.documentElement.lang === 'es';
  const url = 'https://api.openalex.org/authors/https://orcid.org/0000-0002-5076-7205';

  fetch(url)
    .then(response => {
      if (!response.ok) throw new Error('Citation data unavailable');
      return response.json();
    })
    .then(author => {
      const years = author.counts_by_year;
      if (!Array.isArray(years) || !years.length) throw new Error('No citation data');
      const sorted = years.filter(item => Number.isInteger(item.year) && Number.isInteger(item.cited_by_count) && item.cited_by_count >= 0)
        .sort ( (a, b) => a.year - b.year);
      if (!sorted.length) throw new Error('No valid citation data');
      const max = Math.max(...sorted.map(item => item.cited_by_count), 1);
      const list = document.createElement('ul');
      list.className = 'citation-chart';
      for (const item of sorted) {
        const row = document.createElement('li');
        const year = document.createElement('span');
        const track = document.createElement('span');
        const bar = document.createElement('span');
        const count = document.createElement('span');
        year.textContent = item.year;
        track.className = 'citation-track';
        track.setAttribute('aria-hidden', 'true');
        bar.className = 'citation-bar';
        bar.style.width = `${item.cited_by_count / max * 100}%`;
        track.append(bar);
        count.textContent = item.cited_by_count;
        count.setAttribute('aria-label', `${item.cited_by_count} ${spanish ? 'citas' : 'citations'}`);
        row.append(year, track, count);
        list.append(row);
      }
      chart.replaceChildren(list);
    })
    .catch(() => {
      chart.textContent = spanish
        ? 'No se pudieron cargar las citas. Consulta el perfil de OpenAlex mediante el enlace de arriba.'
        : 'Citation data could not be loaded. Visit the OpenAlex profile using the link above.';
    });
})();
