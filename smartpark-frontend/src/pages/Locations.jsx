
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  MapPin,
  Pencil,
  Trash2,
  X,
  Navigation,
  Building2,
  CheckCircle2,
  CircleAlert,
} from "lucide-react";

import {
  getAllLocations,
  addLocation,
  updateLocation,
  deactivateLocation,
} from "../services/api";

const emptyForm = {
  locationName: "",
  locationType: "",
  address: "",
  latitude: "",
  longitude: "",
  description: "",
  active: true,
};

function Locations() {
  const [locations, setLocations] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ ...emptyForm });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch all parking locations
  const fetchLocations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllLocations();
      setLocations(response.data);
    } catch (err) {
      console.error("Error fetching locations:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load parking locations. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load locations when page opens
  useEffect(() => {
    fetchLocations();
  }, []);

  // Search and filter
  const filteredLocations = locations.filter((location) => {
    const matchesSearch =
      location.locationName?.toLowerCase().includes(search.toLowerCase()) ||
      location.address?.toLowerCase().includes(search.toLowerCase()) ||
      location.locationType?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Active" && location.active) ||
      (filter === "Inactive" && !location.active);

    return matchesSearch && matchesFilter;
  });

  // Statistics
  const activeCount = locations.filter((item) => item.active).length;
  const inactiveCount = locations.length - activeCount;

  // Open add modal
  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setError("");
    setShowModal(true);
  };

  // Open edit modal
  const openEditModal = (location) => {
    setEditingId(location.id);

    setFormData({
      locationName: location.locationName || "",
      locationType: location.locationType || "",
      address: location.address || "",
      latitude: location.latitude ?? "",
      longitude: location.longitude ?? "",
      description: location.description || "",
      active: location.active ?? true,
    });

    setError("");
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingId(null);
    setFormData({ ...emptyForm });
    setError("");
  };

  // Handle form changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Add or update location
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const locationData = {
        locationName: formData.locationName.trim(),
        locationType: formData.locationType.trim(),
        address: formData.address.trim(),
        latitude: Number(formData.latitude),
        longitude: Number(formData.longitude),
        description: formData.description.trim(),
        active: formData.active,
      };

      if (
        !Number.isFinite(locationData.latitude) ||
        !Number.isFinite(locationData.longitude)
      ) {
        setError("Please enter valid GPS coordinates.");
        return;
      }

      if (editingId !== null) {
        await updateLocation(editingId, locationData);
      } else {
        await addLocation(locationData);
      }

      await fetchLocations();

      setShowModal(false);
      setEditingId(null);
      setFormData({ ...emptyForm });
    } catch (err) {
      console.error("Error saving location:", err);

      setError(
        err.response?.data?.message ||
          "Failed to save parking location. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Deactivate location
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this parking location?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deactivateLocation(id);
      await fetchLocations();
    } catch (err) {
      console.error("Error deactivating location:", err);

      setError(
        err.response?.data?.message ||
          "Failed to deactivate parking location."
      );
    }
  };

  return (
    <div className="locations-page">

      {/* Page Heading */}
      <div className="page-intro">
        <div>
          <h2>Parking Locations</h2>
          <p>
            Manage your parking facilities and GPS information.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Location
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {/* Statistics */}
      <div className="location-stats">

        <div className="location-stat-card">
          <div className="location-stat-icon blue">
            <Building2 size={22} />
          </div>

          <div>
            <span>Total Locations</span>
            <h3>{locations.length}</h3>
          </div>
        </div>

        <div className="location-stat-card">
          <div className="location-stat-icon green">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <span>Active Locations</span>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="location-stat-card">
          <div className="location-stat-icon orange">
            <CircleAlert size={22} />
          </div>

          <div>
            <span>Inactive Locations</span>
            <h3>{inactiveCount}</h3>
          </div>
        </div>

      </div>

      {/* Locations Table */}
      <div className="locations-table-card">

        <div className="table-toolbar">
          <div>
            <h3>All Parking Locations</h3>
            <p>View and manage registered locations.</p>
          </div>

          <div className="table-controls">

            <div className="search-box">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search locations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

          </div>
        </div>

        <div className="table-responsive">
          <table className="locations-table">

            <thead>
              <tr>
                <th>LOCATION</th>
                <th>TYPE</th>
                <th>ADDRESS</th>
                <th>GPS COORDINATES</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6" className="empty-table">
                    Loading parking locations...
                  </td>
                </tr>
              ) : filteredLocations.length > 0 ? (
                filteredLocations.map((location) => (
                  <tr key={location.id}>

                    <td>
                      <div className="location-name-cell">

                        <div className="location-table-icon">
                          <MapPin size={19} />
                        </div>

                        <div>
                          <strong>{location.locationName}</strong>
                          <span>ID: #{location.id}</span>
                        </div>

                      </div>
                    </td>

                    <td>{location.locationType}</td>

                    <td>
                      <div className="address-cell">
                        <MapPin size={15} />
                        {location.address}
                      </div>
                    </td>

                    <td>
                      <div className="gps-cell">
                        <Navigation size={14} />

                        <span>
                          {location.latitude}, {location.longitude}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          location.active
                            ? "active-status"
                            : "inactive-status"
                        }`}
                      >
                        {location.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">

                        <button
                          className="edit-button"
                          title="Edit / Change status"
                          onClick={() => openEditModal(location)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-button"
                          title="Deactivate location"
                          onClick={() => handleDelete(location.id)}
                          disabled={!location.active}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-table">
                    {search || filter !== "All"
                      ? "No matching parking locations found."
                      : "No parking locations available. Add your first location."}
                  </td>
                </tr>
              )}

            </tbody>

          </table>
        </div>

        <div className="table-footer">
          Showing {loading ? 0 : filteredLocations.length} of{" "}
          {locations.length} locations
        </div>

      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={closeModal}
        >
          <div
            className="location-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <div>
                <h3>
                  {editingId !== null
                    ? "Edit Parking Location"
                    : "Add New Location"}
                </h3>

                <p>
                  Enter the parking facility information below.
                </p>
              </div>

              <button
                className="modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-grid">

                <div className="form-group">
                  <label>Location Name *</label>

                  <input
                    name="locationName"
                    value={formData.locationName}
                    onChange={handleChange}
                    placeholder="Enter location name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Location Type *</label>

                  <input
                    name="locationType"
                    value={formData.locationType}
                    onChange={handleChange}
                    placeholder="e.g. Mall, Office, Public"
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>Address *</label>

                  <input
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter complete address"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Latitude *</label>

                  <input
                    name="latitude"
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    value={formData.latitude}
                    onChange={handleChange}
                    placeholder="e.g. 12.9815"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Longitude *</label>

                  <input
                    name="longitude"
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    value={formData.longitude}
                    onChange={handleChange}
                    placeholder="e.g. 80.2180"
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>Description</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter location description"
                    rows="3"
                  />
                </div>

                {/* Active / Inactive Checkbox */}
                <div className="form-group full-width">
                  <label className="active-checkbox">
                    <input
                      type="checkbox"
                      name="active"
                      checked={formData.active}
                      onChange={handleChange}
                    />
                    <span>Location is active</span>
                  </label>
                </div>

              </div>

              {/* Modal Error */}
              {error && (
                <p className="error-message" role="alert">
                  {error}
                </p>
              )}

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes"
                      : "Add Location"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default Locations;
