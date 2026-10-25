import axios from "axios";

export const TOKEN_KEY = "dn_token";

const http = axios.create({
  baseURL: "https://katalog-dapur-neka-zzs1.vercel.app/apis",
  headers: {
    Accept: "application/json",
  },
});

http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default http;
