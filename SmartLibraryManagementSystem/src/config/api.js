const isLocalDevelopment =
  import.meta.env.DEV &&
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1");

const fallbackUrl = isLocalDevelopment
  ? "http://localhost:8080"
  : "https://smart-library-management-system-az41.onrender.com";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || fallbackUrl
).replace(/\/+$/, "");
