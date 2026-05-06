const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(method, path, body = null, auth = true, params = null) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = localStorage.getItem("rms_token");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let url = `${BASE}${path}`;
  if (params) {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== "")
    );
    if (qs.toString()) url += `?${qs}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  get:    (path, params = null) => request("GET",    path, null, true, params),
  post:   (path, body)          => request("POST",   path, body),
  put:    (path, body)          => request("PUT",    path, body),
  delete: (path)                => request("DELETE", path),
};
