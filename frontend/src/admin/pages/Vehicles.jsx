import React, { useState, useEffect } from 'react';
import VehicleList from '../components/VehicleList';
import VehicleForm from '../components/VehicleForm';
import { vehicleAPI } from "../../services/vehicleAPI";
import { categoryAPI } from "../../services/api";
import { mapVehicleFromBackend, mapStatusToBackend } from "../../utils/vehicleMapper";
import './Vehicles.css';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const [categories, setCategories] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    rented: 0,
    maintenance: 0
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    await Promise.all([loadVehicles(), loadStats(), loadCategories()]);
  };

  const loadVehicles = async () => {
    try {
      const res = await vehicleAPI.getAll();
      const mapped = res.data.map(mapVehicleFromBackend);

      setVehicles(mapped);
      setFilteredVehicles(mapped);
    } catch (err) {
      console.error("Failed to load vehicles:", err);
    }
  };

  const loadStats = async () => {
    try {
      const res = await vehicleAPI.getStats();
      setStats({
        total: res.data.total || 0,
        available: res.data.disponible || 0,
        rented: res.data["loué"] || 0,
        maintenance: res.data.maintenance || 0
      });
    } catch (err) {
      console.error("Failed to load stats:", err);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await categoryAPI.getAll();
      setCategories(res.data);
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  };

  useEffect(() => {
    filterVehicles();
  }, [searchTerm, filterCategory, filterStatus, vehicles]);

  const filterVehicles = () => {
    let filtered = vehicles;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(vehicle =>
        (vehicle.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (vehicle.model || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (vehicle.plateNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (vehicle.brand || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(v => v.type === filterCategory);
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(v => v.status === filterStatus);
    }

    setFilteredVehicles(filtered);
  };

  const handleAddVehicle = () => {
    setEditingVehicle(null);
    setShowForm(true);
  };

  const handleEditVehicle = (vehicle) => {
    setEditingVehicle(vehicle);
    setShowForm(true);
  };

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm("Are you sure you want to delete this vehicle?")) return;

    try {
      await vehicleAPI.delete(id);
      await loadAll();
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Delete failed.");
    }
  };

  const handleSaveVehicle = async (vehicleData) => {
    try {
      if (editingVehicle) {
        await vehicleAPI.update(editingVehicle.id, vehicleData);
      } else {
        await vehicleAPI.create(vehicleData);
      }

      setShowForm(false);
      setEditingVehicle(null);
      await loadAll();
    } catch (err) {
      console.error("Save vehicle error:", err.response?.data || err);
      alert(err.response?.data?.msg || "Save failed.");
    }
  };

  // 🔥 FIXED — status update now uses FormData for correct backend format
  const handleStatusChange = async (id, newStatus) => {
    try {
      const formData = new FormData();
      formData.append("statut", mapStatusToBackend(newStatus));

      await vehicleAPI.update(id, formData);

      await loadAll();
    } catch (err) {
      console.error("Status update failed:", err);
      alert("Status update failed.");
    }
  };

  const statusOptions = ['all', 'available', 'rented', 'maintenance'];

  return (
    <div className="vehicles-page">
      <div className="vehicles-header">
        <h1 className="page-title">Vehicle Management</h1>
        <button className="btn btn-primary" onClick={handleAddVehicle}>
          <i className="fas fa-plus"></i> Add New Vehicle
        </button>
      </div>

      <div className="vehicles-filters">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search vehicles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Category:</label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="filter-select"
          >
            <option value="all">All</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.nom}>
                {cat.nom}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Status:</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            {statusOptions.map(status => (
              <option key={status} value={status}>
                {status === 'all'
                  ? 'All'
                  : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showForm ? (
        <VehicleForm
          vehicle={editingVehicle}
          categories={categories}
          onSave={handleSaveVehicle}
          onCancel={() => {
            setShowForm(false);
            setEditingVehicle(null);
          }}
        />
      ) : (
        <VehicleList
          vehicles={filteredVehicles}
          onEdit={handleEditVehicle}
          onDelete={handleDeleteVehicle}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};

export default Vehicles;
