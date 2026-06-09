import axios from "axios";
import { API_CONFIG } from "../config/api";

const axiosClient = axios.create({
  baseURL: API_CONFIG.API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default axiosClient;
