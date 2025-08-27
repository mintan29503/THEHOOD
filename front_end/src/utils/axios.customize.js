import axios from "axios";

const instance = axios.create({
  baseURL: import.meta.env.VITE_URL_BACKEND,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

console.log("URL Backend:", import.meta.env.VITE_URL_BACKEND);

instance.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      return Promise.reject(error.response);
    }
    return Promise.reject(error);
  }
);

export default instance;
