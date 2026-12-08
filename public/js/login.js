const loginForm = document.getElementById('loginForm');
const loggedIn = document.getElementById('loggedIn');
const loginMessage = document.getElementById('loginMessage');

function showLoggedIn(username) {
  document.getElementById('whoami').textContent = username;
  loginForm.classList.add('hidden');
  loggedIn.classList.remove('hidden');
}

// If a session already exists, skip straight to the "maintain records" button.
api('/api/me', { redirectOn401: false })
  .then((me) => showLoggedIn(me.username))
  .catch(() => { /* not logged in: keep showing the form */ });

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearMessage(loginMessage);

  const username = loginForm.username.value.trim();
  const password = loginForm.password.value;
  if (!username || !password) {
    showMessage(loginMessage, 'error', 'Enter a username and password.');
    return;
  }

  try {
    const me = await api('/api/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
      redirectOn401: false,
    });
    loginForm.reset();
    showLoggedIn(me.username);
  } catch (err) {
    showMessage(loginMessage, 'error', err.message);
  }
});
