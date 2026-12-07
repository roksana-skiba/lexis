// ============================================================
// Lexis — klient API
// ============================================================
// W dev używamy localhost / vite proxy.
// Na produkcji (jawor) endpointy są pod ./api/* względem index.html.

const API_BASE =
  import.meta.env.VITE_API_BASE ||
  (import.meta.env.DEV ? 'http://localhost:8000/api' : 'api');

async function request(path, options = {}) {
  const url = `${API_BASE}/${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    /* ignore */
  }
  if (!res.ok) {
    throw new Error(data.error || `Błąd: ${res.status}`);
  }
  return data;
}

export const api = {
  register: (payload) =>
    request('register.php', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload) =>
    request('login.php', { method: 'POST', body: JSON.stringify(payload) }),

  contact: (payload) =>
    request('contact.php', { method: 'POST', body: JSON.stringify(payload) }),

  words: (level) =>
    request(level ? `words.php?level=${encodeURIComponent(level)}` : 'words.php'),
};
