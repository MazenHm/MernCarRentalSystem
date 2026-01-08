import React, { useEffect, useState } from "react";
import { categoryAPI } from "../../services/api";
import "./Categories.css";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState({
    nom: "",
    description: "",
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const res = await categoryAPI.getAll();
      setCategories(res.data);
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  };

  const handleEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({ nom: cat.nom, description: cat.description || "" });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await categoryAPI.delete(id);
      loadCategories();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Delete failed.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await categoryAPI.update(editingCategory._id, formData);
      } else {
        await categoryAPI.create(formData);
      }

      setShowForm(false);
      setEditingCategory(null);
      setFormData({ nom: "", description: "" });
      loadCategories();
    } catch (err) {
      console.error("Save error:", err);
      alert("Save failed");
    }
  };

  return (
    <div className="categories-page">
      <div className="categories-header">
        <h1 className="page-title">Category Management</h1>
        <button className="btn btn-primary" onClick={() => {
          setEditingCategory(null);
          setFormData({ nom: "", description: "" });
          setShowForm(true);
        }}>
          <i className="fas fa-plus"></i> New Category
        </button>
      </div>

      {showForm && (
        <div className="category-form">
          <h2>{editingCategory ? "Edit Category" : "Add Category"}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Category Name *</label>
              <input
                type="text"
                required
                value={formData.nom}
                onChange={(e) =>
                  setFormData({ ...formData, nom: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                required
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              ></textarea>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="categories-list">
        <table className="category-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat._id}>
                <td>{cat.nom}</td>
                <td>{cat.description || "No description"}</td>
                <td className="actions">
                  <button className="btn-small edit" onClick={() => handleEdit(cat)}>
                    <i className="fas fa-edit"></i>
                  </button>
                  <button className="btn-small delete" onClick={() => handleDelete(cat._id)}>
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </td>
              </tr>
            ))}

            {categories.length === 0 && (
              <tr>
                <td colSpan={3} className="empty-message">
                  No categories found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Categories;
