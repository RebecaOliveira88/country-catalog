// Small helper shared by every page for talking to the Express API.
async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options,
  });

  let data = null;
  try { data = await res.json(); } catch (e) { /* empty body */ }

  // Session expired or not logged in -> back to the login page (except on the login page itself).
  if (res.status === 401 && options.redirectOn401 !== false) {
    window.location.href = '/';
    throw new Error('Not logged in');
  }

  if (!res.ok) {
    const err = new Error((data && data.error) || 'Request failed');
    err.details = data && data.errors;
    err.status = res.status;
    throw err;
  }
  return data;
}

function showMessage(el, type, text, list) {
  el.className = `message ${type}`;
  el.textContent = '';
  if (list && list.length) {
    const ul = document.createElement('ul');
    list.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    el.appendChild(ul);
  } else {
    el.textContent = text;
  }
}

function clearMessage(el) {
  el.className = 'message';
  el.textContent = '';
}

async function logout() {
  try { await api('/api/logout', { method: 'POST', redirectOn401: false }); } catch (e) { /* ignore */ }
  window.location.href = '/';
}

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('logoutBtn');
  if (btn) btn.addEventListener('click', logout);
});
