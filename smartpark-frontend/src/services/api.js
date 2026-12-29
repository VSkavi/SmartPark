
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token to protected API requests
api.interceptors.request.use(
  (config) => {
    const isLoginRequest = config.url === "/auth/login";
    const token = sessionStorage.getItem("token");

    // Login must not send an old JWT token
    if (isLoginRequest) {
      delete config.headers.Authorization;
    } else if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ===============================
// PARKING LOCATIONS API
// ===============================

export const getAllLocations = () => api.get("/locations");

export const getLocationById = (id) =>
  api.get(`/locations/${id}`);

export const addLocation = (locationData) =>
  api.post("/locations", locationData);

export const updateLocation = (id, locationData) =>
  api.put(`/locations/${id}`, locationData);

export const deactivateLocation = (id) =>
  api.delete(`/locations/${id}`);

// ===============================
// PARKING FLOORS API
// ===============================

export const getAllFloors = () => api.get("/floors");

export const getFloorById = (id) =>
  api.get(`/floors/${id}`);

export const addFloor = (floorData) =>
  api.post("/floors", floorData);

export const updateFloor = (id, floorData) =>
  api.put(`/floors/${id}`, floorData);

export const deleteFloor = (id) =>
  api.delete(`/floors/${id}`);

// ===============================
// PARKING ZONES API
// ===============================

export const getAllZones = () => api.get("/zones");

export const getZoneById = (id) =>
  api.get(`/zones/${id}`);

export const addZone = (zoneData) =>
  api.post("/zones", zoneData);

export const updateZone = (id, zoneData) =>
  api.put(`/zones/${id}`, zoneData);

export const deleteZone = (id) =>
  api.delete(`/zones/${id}`);

// ===============================
// PARKING SLOTS API
// ===============================

export const getAllSlots = () => api.get("/slots");

export const getSlotById = (id) =>
  api.get(`/slots/${id}`);

export const addSlot = (slotData) =>
  api.post("/slots", slotData);

export const updateSlot = (id, slotData) =>
  api.put(`/slots/${id}`, slotData);

export const deleteSlot = (id) =>
  api.delete(`/slots/${id}`);

// ===============================
// BOOKINGS API
// ===============================

export const getAllBookings = () =>
  api.get("/bookings");

export default api;
