// Small fetch wrapper. All API calls go through here.
export const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'noor_token';

export const WAKING_MESSAGE = 'Our server is waking up. Please try again in a few seconds.';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Anonymous id for this browser, so visitors can like and comment without an account. */
const DEVICE_KEY = 'littlelearners_device';
export function deviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = (crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9-]/g, '');
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

/** Full URL for a public uploaded file (thumbnail / preview). The feed may already send a direct link. */
export const fileUrl = (name) => (!name ? '' : /^https?:\/\//.test(name) ? name : `${API_ORIGIN}/uploads/${name}`);

/** Full URL for a server-relative path such as a stream URL. */
export const apiUrl = (path) => (path ? `${API_ORIGIN}${path}` : '');

export async function request(path, { method = 'GET', body, formData } = {}) {
  const headers = { 'X-Device-Id': deviceId() };
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${API_ORIGIN}/api${path}`, {
      method,
      headers,
      body: formData || (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    // No answer at all (the free server is waking up, or the phone is offline). Browsers word this
    // differently ("Failed to fetch", "Load failed"...), so give one friendly message. No status = retryable.
    throw new Error(WAKING_MESSAGE);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

/** Upload with progress (fetch has no upload progress, so XHR is used). */
export function upload(path, { method = 'POST', formData, onProgress }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, `${API_ORIGIN}/api${path}`);
    const token = tokenStore.get();
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* empty */
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data.message || `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error('Upload could not reach the server. Check your internet and try again.'));
    xhr.send(formData);
  });
}
