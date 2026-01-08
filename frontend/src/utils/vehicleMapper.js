// src/utils/vehicleMapper.js

/**
 * Map vehicle from backend format to frontend format
 * @param {Object} v - Vehicle object from backend
 * @returns {Object} Frontend-ready vehicle
 */
export const mapVehicleFromBackend = (v) => {
  if (!v) return null;

  // ---- STATUS MAPPING (SAFE) ----
  const status =
    v.statut === "disponible"
      ? "available"
      : v.statut === "loué"
      ? "rented"
      : "maintenance";

  // ---- CATEGORY NAME HANDLING (POPULATED OR RAW ID) ----
  const categoryName =
    typeof v.categorie === "object" && v.categorie?.nom
      ? v.categorie.nom               // populated object
      : typeof v.categorie === "string"
      ? v.categorie                   // raw string ID or name
      : "Other";

  // ---- SAFE PRICE ----
  const dailyRate = Number(v.prixParJour) || 0;

  return {
    // IDs
    id: v._id,

    // Display
    name: `${v.marque || "Unknown"} ${v.modele || ""}`.trim(),
    brand: v.marque || "",
    model: v.modele || "",
    year: v.annee || "",

    // Classification
    categorieId: typeof v.categorie === "object" ? v.categorie._id : v.categorie,
    type: categoryName, // Used in filters & UI

    // Vehicle info
    color: v.color || "Gray",
    plateNumber: v.plateNumber || "",

    // Pricing
    dailyRate,
    hourlyRate: dailyRate ? dailyRate / 5 : 0,

    // Status
    status,

    // Features (optional display tags)
    features: categoryName ? [categoryName] : [],

    // Image (base64 stored in MongoDB)
    image: v.image || ""
  };
};

/**
 * Map vehicle status from frontend to backend
 * @param {string} status - Frontend status
 * @returns {string} Backend status
 */
export const mapStatusToBackend = (status) => {
  if (status === "available") return "disponible";
  if (status === "rented") return "loué";
  return "maintenance";
};
