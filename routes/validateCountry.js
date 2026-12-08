// Server-side validation. The browser form also checks these rules,
// but the server never trusts the browser, so every rule is enforced here too.

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateCountry(body) {
  const errors = [];

  const country_name = cleanText(body.country_name);
  const popular_site = cleanText(body.popular_site);
  const capital = cleanText(body.capital);

  if (!country_name) errors.push('Country name is required.');
  else if (country_name.length > 30) errors.push('Country name must be 30 characters or fewer.');

  if (!popular_site) errors.push('Popular site is required.');
  else if (popular_site.length > 50) errors.push('Popular site must be 50 characters or fewer.');

  if (!capital) errors.push('Capital is required.');
  else if (capital.length > 30) errors.push('Capital must be 30 characters or fewer.');

  // Population: whole number >= 0 that fits in a PostgreSQL INTEGER.
  const popRaw = String(body.population ?? '').trim();
  let population = null;
  if (!/^\d+$/.test(popRaw)) {
    errors.push('Population must be a whole number greater than or equal to 0.');
  } else {
    population = Number(popRaw);
    if (population > 2147483647) errors.push('Population is too large.');
  }

  // Visited: optional; when supplied it must be Y or N.
  let visited = cleanText(body.visited).toUpperCase();
  if (visited === '') visited = null;
  else if (visited !== 'Y' && visited !== 'N') errors.push('Visited must be Y, N, or left blank.');

  return {
    errors,
    country: { country_name, popular_site, capital, population, visited },
  };
}

module.exports = validateCountry;
