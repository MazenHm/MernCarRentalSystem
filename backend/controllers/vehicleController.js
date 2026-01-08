const Vehicle = require("../models/Vehicle");
const Category = require("../models/Category");

const imageToBase64 = (file) =>
  file ? `data:${file.mimetype};base64,${file.buffer.toString("base64")}` : null;

// ================= GET ALL =================
exports.getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find()
      .populate("categorie", "nom description"); // populate only required fields
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};

// ================= GET BY ID =================
exports.getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate("categorie", "nom description");

    if (!vehicle)
      return res.status(404).json({ msg: "Véhicule introuvable" });

    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};

// ================= CREATE VEHICLE =================
exports.createVehicle = async (req, res) => {
  try {
    const {
      marque,
      modele,
      annee,
      prixParJour,
      plateNumber,
      color,
      categorie,
      statut
    } = req.body;

    // Validate required fields
    if (!marque || !modele || !annee || !prixParJour || !plateNumber || !color || !categorie) {
      return res.status(400).json({ msg: "Tous les champs sont requis" });
    }

    // Validate image
    if (!req.file) {
      return res.status(400).json({ msg: "Vehicle image is required" });
    }

    // Validate category exists
    const categoryExists = await Category.findById(categorie);
    if (!categoryExists) {
      return res.status(400).json({ msg: "Categorie invalide" });
    }

    const newVehicle = await Vehicle.create({
      marque,
      modele,
      annee,
      prixParJour,
      plateNumber,
      color,
      categorie, // ObjectId
      statut: statut || "disponible",
      image: imageToBase64(req.file)
    });

    res.status(201).json(newVehicle);
  } catch (error) {
    console.error("CREATE VEHICLE ERROR:", error);
    res.status(500).json({ msg: error.message });
  }
};

// ================= UPDATE VEHICLE =================
exports.updateVehicle = async (req, res) => {
  try {
    const updateData = { ...req.body };

    // Validate category if updated
    if (req.body.categorie) {
      const categoryExists = await Category.findById(req.body.categorie);
      if (!categoryExists) {
        return res.status(400).json({ msg: "Categorie invalide" });
      }
    }

    // Convert image
    if (req.file) {
      updateData.image = imageToBase64(req.file);
    }

    const updatedVehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate("categorie", "nom description");

    if (!updatedVehicle) {
      return res.status(404).json({ msg: "Véhicule introuvable" });
    }

    res.json(updatedVehicle);
  } catch (error) {
    console.error("UPDATE VEHICLE ERROR:", error);
    res.status(500).json({ msg: error.message });
  }
};

// ================= DELETE VEHICLE =================
exports.deleteVehicle = async (req, res) => {
  try {
    const deleted = await Vehicle.findByIdAndDelete(req.params.id);

    if (!deleted)
      return res.status(404).json({ msg: "Véhicule introuvable" });

    res.json({ msg: "Véhicule supprimé" });
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};

// ================= STATS =================
exports.getVehicleStats = async (req, res) => {
  try {
    const statsAgg = await Vehicle.aggregate([
      { $group: { _id: "$statut", count: { $sum: 1 } } }
    ]);

    const statsObj = statsAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const total = await Vehicle.countDocuments();

    res.json({
      total,
      disponible: statsObj["disponible"] || 0,
      loué: statsObj["loué"] || 0,
      maintenance: statsObj["maintenance"] || 0
    });
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};
