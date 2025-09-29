// Validate and set BASE_URL
const validateBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  
  if (!envUrl) {
    console.warn("VITE_API_BASE_URL not set. Using mock API mode.");
    return "";
  }
  
  try {
    new URL(envUrl); // Validate URL format
    return envUrl.replace(/\/+$/, "");
  } catch {
    console.error("Invalid VITE_API_BASE_URL format:", envUrl);
    return "";
  }
};

const BASE_URL = validateBaseUrl();

async function request(path, { method = "GET", data, headers, signal } = {}) {
  const url = `${BASE_URL}/${String(path).replace(/^\/+/, "")}`;

  const options = {
    method,
    headers: {
      ...(data instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    signal,
  };

  if (data !== undefined) {
    options.body = data instanceof FormData ? data : JSON.stringify(data);
  }

  const res = await fetch(url, options);
  const text = await res.text();
  let json = null;

  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* non-json */
  }

  if (!res.ok) {
    const err = new Error(json?.message || json?.error || res.statusText);
    err.status = res.status;
    err.payload = json ?? text;
    throw err;
  }

  return json;
}

export default request;