const rowsEl = document.getElementById('countryRows');
const pageMessage = document.getElementById('pageMessage');
const mapModal = document.getElementById('mapModal');
const mapFrame = document.getElementById('mapFrame');
const mapTitle = document.getElementById('mapTitle');

function cell(label, text, className) {
  const td = document.createElement('td');
  td.dataset.label = label;
  if (className) td.className = className;
  td.textContent = text;
  return td;
}

function button(text, className, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `btn small ${className}`;
  b.textContent = text;
  b.addEventListener('click', onClick);
  return b;
}

function render(countries) {
  rowsEl.textContent = '';
  if (!countries.length) {
    const tr = document.createElement('tr');
    const td = cell('', 'No countries yet. Use "Add Country" below to create one.');
    td.colSpan = 7;
    tr.appendChild(td);
    rowsEl.appendChild(tr);
    return;
  }

  countries.forEach((c) => {
    const tr = document.createElement('tr');
    tr.appendChild(cell('ID', c.country_id));
    tr.appendChild(cell('Country', c.country_name));
    tr.appendChild(cell('Capital', c.capital));
    tr.appendChild(cell('Popular Site', c.popular_site));
    tr.appendChild(cell('Population', Number(c.population).toLocaleString(), 'num'));

    const visited = cell('Visited', '');
    if (c.visited) {
      const badge = document.createElement('span');
      badge.className = `badge ${c.visited}`;
      badge.textContent = c.visited === 'Y' ? 'Yes' : 'No';
      visited.appendChild(badge);
    } else {
      visited.textContent = '—';
    }
    tr.appendChild(visited);

    const actions = cell('Actions', '', 'actions');
    actions.appendChild(button('Edit', '', () => {
      window.location.href = `/country-form?id=${c.country_id}`;
    }));
    actions.appendChild(button('Delete', 'danger', () => deleteCountry(c)));
    actions.appendChild(button('Map', 'secondary', () => openMap(c)));
    tr.appendChild(actions);

    rowsEl.appendChild(tr);
  });
}

async function load() {
  try {
    render(await api('/api/countries'));
  } catch (err) {
    showMessage(pageMessage, 'error', err.message);
  }
}

async function deleteCountry(c) {
  const ok = window.confirm(`Delete ${c.country_name}? This cannot be undone.`);
  if (!ok) return;
  try {
    await api(`/api/countries/${c.country_id}`, { method: 'DELETE' });
    showMessage(pageMessage, 'ok', `${c.country_name} was deleted.`);
    load();
  } catch (err) {
    showMessage(pageMessage, 'error', err.message);
  }
}

function openMap(c) {
  mapTitle.textContent = `Map: ${c.country_name}`;
  // Google Maps embed (no API key needed). Zoom 4 shows the whole country.
  mapFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(c.country_name)}&z=4&output=embed`;
  mapModal.classList.remove('hidden');
}

function closeMap() {
  mapModal.classList.add('hidden');
  mapFrame.src = 'about:blank';
}

document.getElementById('closeMap').addEventListener('click', closeMap);
mapModal.addEventListener('click', (e) => { if (e.target === mapModal) closeMap(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMap(); });

// Show a one-time message passed from the add/edit page
const flash = sessionStorage.getItem('flash');
if (flash) {
  showMessage(pageMessage, 'ok', flash);
  sessionStorage.removeItem('flash');
}

load();
