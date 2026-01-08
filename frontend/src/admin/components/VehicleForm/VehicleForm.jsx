import React, { useState, useEffect } from "react";
import "./VehicleForm.css";

const VehicleForm = ({ vehicle, categories = [], onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    brand: "",
    model: "",
    year: new Date().getFullYear(),
    color: "Black",
    plateNumber: "",
    dailyRate: 0,
    hourlyRate: 0,
    status: "available",
    categorie: "",   // IMPORTANT: matches backend field name
    features: [],
    image: null
  });

  const colors = ["Black", "White", "Red", "Blue", "Gray", "Silver", "Green"];
  const statuses = ["available", "rented", "maintenance"];
  const brands = ["Tesla", "Toyota", "BMW", "Honda", "Mercedes", "Audi", "Ford"];

  useEffect(() => {
    if (vehicle) {
      setFormData({
        brand: vehicle.brand || "",
        model: vehicle.model || "",
        year: vehicle.year || new Date().getFullYear(),
        color: vehicle.color || "Black",
        plateNumber: vehicle.plateNumber || "",
        dailyRate: vehicle.dailyRate || 0,
        hourlyRate: vehicle.hourlyRate || 0,
        status: vehicle.status || "available",
        categorie: vehicle.categorieId || "", // populated from mapper
        image: null
      });
    }
  }, [vehicle]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = new FormData();

    // backend expects French field names
    data.append("marque", formData.brand);
    data.append("modele", formData.model);
    data.append("annee", formData.year);
    data.append("prixParJour", formData.dailyRate);
    data.append("plateNumber", formData.plateNumber);
    data.append("color", formData.color);
    data.append("categorie", formData.categorie); // CORRECT

    data.append(
      "statut",
      formData.status === "available"
        ? "disponible"
        : formData.status === "rented"
        ? "loué"
        : "maintenance"
    );

    if (formData.image) {
      data.append("image", formData.image);
    }

    onSave(data);
  };

  return (
    <div className="vehicle-form-container">
      <div className="form-header">
        <h2>{vehicle ? "Edit Vehicle" : "Add New Vehicle"}</h2>
        <p>Fill in the vehicle details below</p>
      </div>

      <form onSubmit={handleSubmit} className="vehicle-form">
        <div className="form-grid">

          {/* BASIC INFO */}
          <div className="form-section">
            <h3 className="section-title">Basic Information</h3>

            <div className="form-group">
              <label>Brand *</label>
              <select name="brand" value={formData.brand} onChange={handleChange} required>
                <option value="">Select brand</option>
                {brands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Model *</label>
                <input name="model" value={formData.model} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label>Year *</label>
                <input type="number" name="year" value={formData.year} onChange={handleChange} required />
              </div>
            </div>

            {/* CATEGORY DROPDOWN */}
            <div className="form-group">
              <label>Category *</label>
              <select
                name="categorie"
                value={formData.categorie}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.nom}
                    </option>
                  ))
                ) : (
                  <option disabled>No categories available</option>
                )}
              </select>
            </div>

            <div className="form-group">
              <label>Color *</label>
              <select name="color" value={formData.color} onChange={handleChange} required>
                {colors.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Plate Number *</label>
              <input
                name="plateNumber"
                value={formData.plateNumber}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Vehicle Image {vehicle ? "(optional)" : "*"}</label>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
                required={!vehicle}
              />
            </div>
          </div>

          {/* RATES & STATUS */}
          <div className="form-section">
            <h3 className="section-title">Rates & Status</h3>

            <div className="form-row">
              <div className="form-group">
                <label>Daily Rate *</label>
                <input
                  type="number"
                  name="dailyRate"
                  value={formData.dailyRate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Hourly Rate *</label>
                <input
                  type="number"
                  name="hourlyRate"
                  value={formData.hourlyRate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Status *</label>
              <div className="status-options">
                {statuses.map((s) => (
                  <label key={s} className="status-option">
                    <input
                      type="radio"
                      name="status"
                      value={s}
                      checked={formData.status === s}
                      onChange={handleChange}
                      required
                    />
                    <span className={`status-label status-${s}`}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </span>
                  </label>
                ))}
              </div>
            </div>

          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {vehicle ? "Update Vehicle" : "Add Vehicle"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VehicleForm;
