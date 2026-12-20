import axios from "axios";

export const axiosInstance = axios.create({ baseURL: "/api", timeout: 60000 });

export function errorMessage(error) {
  return error.response?.data?.message || "Couldn’t reach Chatty. Check your connection and try again.";
}
