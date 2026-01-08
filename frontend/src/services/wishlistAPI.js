import axios from "./api";

export const wishlistAPI = {
  add: (vehicleId) => axios.post(`/wishlist/add/${vehicleId}`),
  remove: (vehicleId) => axios.delete(`/wishlist/remove/${vehicleId}`),
  get: () => axios.get(`/wishlist`)
};
