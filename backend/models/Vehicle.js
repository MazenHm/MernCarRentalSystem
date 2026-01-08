const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema({
  marque: { type: String, required: true },
  modele: { type: String, required: true },
  annee: { type: Number, required: true },
  prixParJour: { type: Number, required: true },
  plateNumber: { type: String, required: true, unique: true },
  color: { type: String, required: true },
  image: { type: String },

  categorie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true
  },

  statut: {
    type: String,
    enum: ["disponible", "loué", "maintenance"],
    default: "disponible"
  }
}, { timestamps: true });

module.exports = mongoose.model("Vehicle", vehicleSchema);
