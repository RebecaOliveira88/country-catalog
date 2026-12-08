const form = document.getElementById('countryForm');
const formMessage = document.getElementById('formMessage');
const id = new URLSearchParams(window.location.search).get('id');
const isEdit = Boolean(id);

if (isEdit) {
  document.getElementById('formTitle').textContent = 'Edit Country';
  document.getElementById('saveBtn').textContent = 'Save Changes';
  document.title = 'Edit Country | Country Catalog';

  api(`/api/countries/${encodeURIComponent(id)}`)
    .then((c) => {
      form.country_name.value = c.country_name;
      form.capital.value = c.capital;
      form.popular_site.value = c.popular_site;
      form.population.value = c.population;
      form.visited.value = c.visited || '';
    })
    .catch((err) => showMessage(formMessage, 'error', err.message));
}

// Same rules the server enforces, checked first for quick feedback.
function validate(data) {
  const errors = [];
  if (!data.country_name) errors.push('Country name is required.');
  else if (data.country_name.length > 30) errors.push('Country name must be 30 characters or fewer.');
  if (!data.capital) errors.push('Capital is required.');
  else if (data.capital.length > 30) errors.push('Capital must be 30 characters or fewer.');
  if (!data.popular_site) errors.push('Popular site is required.');
  else if (data.popular_site.length > 50) errors.push('Popular site must be 50 characters or fewer.');
  if (!/^\d+$/.test(data.population)) errors.push('Population must be a whole number greater than or equal to 0.');
  if (data.visited && !['Y', 'N'].includes(data.visited)) errors.push('Visited must be Y, N, or blank.');
  return errors;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearMessage(formMessage);

  const data = {
    country_name: form.country_name.value.trim(),
    capital: form.capital.value.trim(),
    popular_site: form.popular_site.value.trim(),
    population: form.population.value.trim(),
    visited: form.visited.value,
  };

  const errors = validate(data);
  if (errors.length) {
    showMessage(formMessage, 'error', '', errors);
    return;
  }

  try {
    const saved = await api(isEdit ? `/api/countries/${encodeURIComponent(id)}` : '/api/countries', {
      method: isEdit ? 'PUT' : 'POST',
      body: JSON.stringify(data),
    });
    sessionStorage.setItem('flash', `${saved.country_name} was ${isEdit ? 'updated' : 'added'}.`);
    window.location.href = '/countries';
  } catch (err) {
    showMessage(formMessage, 'error', err.message, err.details);
  }
});
