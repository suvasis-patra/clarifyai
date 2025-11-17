import axios from "axios";
import { SERVER_URL } from "./constants";

export const apiRequest = axios.create({
  baseURL: SERVER_URL,
  withCredentials: true,
});
