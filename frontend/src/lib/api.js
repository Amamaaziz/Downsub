// Small helper around fetch() for talking to the GrabSub backend.
// Change this if your backend runs on a different port/host.
const API_BASE = "http://localhost:5000/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("grabsub_token");
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export const api = {
  register: (name, email, password) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }),

  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),

  me: () => request("/auth/me"),

  getSubtitles: (url, lang) =>
    request("/media/subtitles", { method: "POST", body: JSON.stringify({ url, lang }) }),

  getMediaInfo: (url) => request(`/media/info?url=${encodeURIComponent(url)}`),

  // Not a fetch() call — this is a direct download link the browser navigates to,
  // so large files stream straight from the backend instead of loading into memory.
  buildMediaDownloadUrl: (url, kind, quality) =>
    `${API_BASE}/media/download?url=${encodeURIComponent(url)}&kind=${encodeURIComponent(kind)}&quality=${encodeURIComponent(quality)}`,

  saveToken: (token) => localStorage.setItem("grabsub_token", token),
  clearToken: () => localStorage.removeItem("grabsub_token"),
  getToken: () => localStorage.getItem("grabsub_token"),
};
