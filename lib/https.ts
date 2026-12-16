import axios from "axios";
import type {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";
// import { handleLogout } from "./utils";

const baseUrl = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://api-test.amaanahsoft.com"
).replace(/\/$/, "");

let isLoggingOut = false;

const API: AxiosInstance = axios.create({
  baseURL: baseUrl,
  headers: { "Content-Type": "application/json" },
});

const getApiHeaders = () => {
  const domain =
    process.env.NEXT_PUBLIC_X_API_DOMAIN ||
    (typeof window !== "undefined" ? window.location.origin : "") ||
    process.env.X_API_DOMAIN;
  const key = process.env.NEXT_PUBLIC_X_API_KEY || process.env.X_API_KEY;
  const secret =
    process.env.NEXT_PUBLIC_X_API_SECRET || process.env.X_API_SECRET;

  return {
    ...(domain ? { "X-API-DOMAIN": domain } : {}),
    ...(key ? { "X-API-KEY": key } : {}),
    ...(secret ? { "X-API-SECRET": secret } : {}),
  };
};

API.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token =
      typeof window !== "undefined"
        ? window.localStorage.getItem("token")
        : null;
    if (config.headers) {
      const apiHeaders = getApiHeaders();
      Object.entries(apiHeaders).forEach(([header, value]) => {
        config.headers[header] = value as string;
      });

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

API.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: any) => {
    // if (error?.response?.status === 401 && !isLoggingOut) {
    //   isLoggingOut = true;
    //   handleLogout();
    //   return;
    // }
    return Promise.reject(error);
  }
);

const handleRequest = async <T>(
  requestFn: () => Promise<AxiosResponse<T>>
): Promise<T | { status: string; message: string }> => {
  try {
    const response = await requestFn();
    return response?.data;
  } catch (error: any) {
    if (error && error?.response?.status === 401)
      return {
        status: "failure",
        message: "",
      };
    if (error?.response?.data?.message) {
      return {
        status: "failure",
        message: error?.response?.data?.message,
      };
    }
    return {
      status: "failure",
      message: "Something went wrong.",
    };
  }
};

export { API, baseUrl, handleRequest, getApiHeaders };
