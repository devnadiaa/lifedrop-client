const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

type ApiOptions = RequestInit & {
  token?: string;
};

export const apiRequest = async <T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> => {
  if (!API_URL) {
    throw new Error("Backend URL is not configured.");
  }

  const { token, headers, ...restOptions } = options;

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...restOptions,
    credentials: "include",
    headers: {
      ...(restOptions.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || result.error || "Something went wrong."
    );
  }

  return result as T;
};