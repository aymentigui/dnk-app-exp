import axios from "axios";
import * as SecureStore from "expo-secure-store";

const BASE_URL = "https://dnk.aimen-blog.com/api";

const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

// Auth
export const loginApi = (email: string, password: string) =>
  api.post("/chefparc/login", { email, password });

// Bus
export const fetchMyBuses = () => api.get("/chefparc/mybuses");

export const fetchBusDetails = (id: string) =>
  api.get(`/chefparc/bus?id=${id}`);

export const fetchBusClockings = (id: string, date: string) =>
  api.get(`/chefparc/clockings?id=${id}&date=${date}`);

export const scanApi = {
  submitScan: (data: {
    type: number;
    matricule: string;
    conducteur_matricule: string;
  }) => api.post("/admin/clocking", data),
};

export const fetchMyBusesExit = (date: string) =>
  api.get(`/chefparc/buses-clockings?type=0&date=${date}`);

export const fetchMyBusesEntry = (date: string) =>
  api.get(`/chefparc/buses-clockings?type=1&date=${date}`);

export const fetchMybusesExistWithoutClocking = (date: string) =>
  api.get(
    `/chefparc/buses-clockings?type=0&filter=without-clocking&date=${date}`,
  );

export const fetchMybusesNotExit = (date: string) =>
  api.get(`/chefparc/busesnotexit?date=${date}`);

export const fetchParks = () => api.get(`/chefparc/parks`);

export const fetchMyBusesPark = (park_id: string) =>
  api.get(`/chefparc/parks/mybuses?park_id=${park_id}`);

export const fetchBusDetailsPark = (id: string) =>
  api.get(`/chefparc/parks/bus?id=${id}`);

export const fetchBusClockingsPark = (id: string, date: string) =>
  api.get(`/chefparc/parks/clockings?id=${id}&date=${date}`);

export const fetchMyBusesExitPark = (date: string, park_id: string) =>
  api.get(
    `/chefparc/parks/buses-clockings?type=0&date=${date}&park_id=${park_id}`,
  );

export const fetchMyBusesEntryPark = (date: string, park_id: string) =>
  api.get(
    `/chefparc/parks/buses-clockings?type=1&date=${date}&park_id=${park_id}`,
  );

export const fetchMybusesExistWithoutClockingPark = (
  date: string,
  park_id: string,
) =>
  api.get(
    `/chefparc/parks/buses-clockings?type=0&filter=without-clocking&date=${date}&park_id=${park_id}`,
  );

export const fetchMybusesNotExitPark = (date: string, park_id: string) =>
  api.get(`/chefparc/parks/busesnotexit?date=${date}&park_id=${park_id}`);

export const fetchCountBus = (park_id?: string) =>
  api.get(`/chefparc/bus-count${park_id ? "?park_id=" + park_id : ""}`);

export const fetchStatistics = (date: string) =>
  api.get(`/chefparc/statistics-regions?date=${date}`);
