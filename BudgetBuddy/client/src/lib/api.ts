import axios from "axios";

export const api = axios.create({
  baseURL: "/api/v1",
  withCredentials: true
});

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

let refreshing: Promise<string> | null = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status !== 401 || original._retry) throw error;
    original._retry = true;
    try {
      refreshing ??= api.post("/auth/refresh").then(({ data }) => {
        setAccessToken(data.accessToken);
        return data.accessToken;
      });
      const token = await refreshing;
      refreshing = null;
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch (refreshError) {
      refreshing = null;
      setAccessToken(null);
      throw refreshError;
    }
  }
);
