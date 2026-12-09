import axios,{ AxiosError } from "axios";
import Cookies from "js-cookie";
import { BASE_URLS } from "@/constants/urls";

const httpService = axios.create({
  baseURL: BASE_URLS.API,
});

export const unsecureHttpService = axios.create({
  baseURL: BASE_URLS.API,
});

unsecureHttpService.interceptors.response.use(
  (data) => data,
  async (error: AxiosError<unknown>) => Promise.reject(error)
);

httpService.interceptors.request.use(
  async (config) => {
    const token = Cookies.get("chase_token");

    if (config.data instanceof FormData) {
      config.headers["Content-Type"] = "multipart/form-data";
    } else {
      config.headers["Content-Type"] = "application/json";
    }

    if (token) {
      config.headers["authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

httpService.interceptors.response.use(
  (data) => data,
  async (error: AxiosError<unknown>) => Promise.reject(error)
);

export default httpService;
