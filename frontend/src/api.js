let csrfToken = "";

export async function refreshCsrfToken() {
  const response = await fetch("/api/auth/csrf", { credentials: "same-origin" });
  const body = await response.json();
  if (!response.ok) throw new Error(body?.message || "Could not start a secure session");
  csrfToken = body.token;
}

export async function api(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    if (!csrfToken) await refreshCsrfToken();
    headers["X-XSRF-TOKEN"] = csrfToken;
  }

  const response = await fetch(path, {
    ...options,
    method,
    credentials: "same-origin",
    headers
  });
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    const error = new Error(body?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return body;
}
