const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type ApiOptions = {
  method?: "GET" | "POST" | "PATCH";
  body?: Record<string, unknown>;
};

export async function apiRequest(path: string, options: ApiOptions = {}) {
  const token =
    typeof window !== "undefined"
      ? JSON.parse(window.localStorage.getItem("pakcrypto-session") || "null")?.token
      : null;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

export { API_BASE_URL };
