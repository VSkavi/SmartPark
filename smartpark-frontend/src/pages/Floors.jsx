
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Layers,
  Pencil,
  Trash2,
  X,
  Building2,
  MapPin,
  CheckCircle2,
  CircleAlert,
} from "lucide-react";

import {
  getAllFloors,
  addFloor,
  updateFloor,
  deleteFloor,
  getAllLocations,
} from "../services/api";

const emptyForm = {
  floorName: "",
  parkingLocationId: "",
};

function Floors() {
  const [floors, setFloors] = useState([]);
  const [locations, setLocations] = useState([]);

  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ ...emptyForm });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch floors
  const fetchFloors = async () => {
    try {
      const response = await getAllFloors();
      setFloors(response.data);
    } catch (err) {
      console.error("Error fetching floors:", err);
      throw err;
    }
  };

  // Fetch parking locations
  const fetchLocations = async () => {
    try {
      const response = await getAllLocations();
      setLocations(response.data);
    } catch (err) {
      console.error("Error fetching locations:", err);
      throw err;
    }
  };

  // Load data when page opens
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        fetchFloors(),
        fetchLocations(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load floors or parking locations. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Search floors
  const filteredFloors = floors.filter((floor) => {
    const searchValue = search.toLowerCase();

    return (
      floor.floorName?.toLowerCase().includes(searchValue) ||
      floor.parkingLocationName?.toLowerCase().includes(searchValue) ||
      String(floor.id).includes(searchValue)
    );
  });

  // Statistics
  const totalFloors = floors.length;

  const locationsWithFloors = new Set(
    floors.map((floor) => floor.parkingLocationId)
  ).size;

  const availableLocations = locations.filter(
    (location) => location.active
  ).length;

  // Open add modal
  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setError("");
    setShowModal(true);
  };

  // Open edit modal
  const openEditModal = (floor) => {
    setEditingId(floor.id);

    setFormData({
      floorName: floor.floorName || "",
      parkingLocationId: String(floor.parkingLocationId ?? ""),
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

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add or update floor
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const floorData = {
        floorName: formData.floorName.trim(),
        parkingLocationId: Number(formData.parkingLocationId),
      };

      if (!floorData.floorName || !floorData.parkingLocationId) {
        setError("Please enter a floor name and select a parking location.");
        return;
      }

      if (editingId !== null) {
        await updateFloor(editingId, floorData);
      } else {
        await addFloor(floorData);
      }

      await fetchFloors();

      setShowModal(false);
      setEditingId(null);
      setFormData({ ...emptyForm });
    } catch (err) {
      console.error("Error saving floor:", err);

      setError(
        err.response?.data?.message ||
          "Failed to save parking floor. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Permanently delete floor
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this parking floor?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteFloor(id);
      await fetchFloors();
    } catch (err) {
      console.error("Error deleting floor:", err);

      setError(
        err.response?.data?.message ||
          "Failed to delete parking floor."
      );
    }
  };

  // Include active locations and the currently assigned location
  // when editing an existing floor.
  const selectableLocations = locations.filter(
    (location) =>
      location.active ||
      location.id === Number(formData.parkingLocationId)
  );

  return (
    <div className="locations-page">

      {/* Page Heading */}
      <div className="page-intro">
        <div>
          <h2>Parking Floors</h2>
          <p>
            Manage parking floors across your registered locations.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Floor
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
            <Layers size={22} />
          </div>

          <div>
            <span>Total Floors</span>
            <h3>{totalFloors}</h3>
          </div>
        </div>

        <div className="location-stat-card">
          <div className="location-stat-icon green">
            <Building2 size={22} />
          </div>

          <div>
            <span>Locations With Floors</span>
            <h3>{locationsWithFloors}</h3>
          </div>
        </div>

        <div className="location-stat-card">
          <div className="location-stat-icon orange">
            <CircleAlert size={22} />
          </div>

          <div>
            <span>Active Locations</span>
            <h3>{availableLocations}</h3>
          </div>
        </div>

      </div>

      {/* Floors Table */}
      <div className="locations-table-card">

        <div className="table-toolbar">
          <div>
            <h3>All Parking Floors</h3>
            <p>View and manage registered parking floors.</p>
          </div>

          <div className="table-controls">

            <div className="search-box">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search floors..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

          </div>
        </div>

        <div className="table-responsive">
          <table className="locations-table">

            <thead>
              <tr>
                <th>FLOOR</th>
                <th>FLOOR ID</th>
                <th>PARKING LOCATION</th>
                <th>LOCATION ID</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="5" className="empty-table">
                    Loading parking floors...
                  </td>
                </tr>
              ) : filteredFloors.length > 0 ? (
                filteredFloors.map((floor) => (
                  <tr key={floor.id}>

                    <td>
                      <div className="location-name-cell">

                        <div className="location-table-icon">
                          <Layers size={19} />
                        </div>

                        <div>
                          <strong>{floor.floorName}</strong>
                          <span>Parking Floor</span>
                        </div>

                      </div>
                    </td>

                    <td>#{floor.id}</td>

                    <td>
                      <div className="address-cell">
                        <MapPin size={15} />
                        {floor.parkingLocationName}
                      </div>
                    </td>

                    <td>#{floor.parkingLocationId}</td>

                    <td>
                      <div className="action-buttons">

                        <button
                          className="edit-button"
                          title="Edit floor"
                          onClick={() => openEditModal(floor)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-button"
                          title="Permanently delete floor"
                          onClick={() => handleDelete(floor.id)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-table">
                    {search
                      ? "No matching parking floors found."
                      : "No parking floors available. Add your first floor."}
                  </td>
                </tr>
              )}

            </tbody>

          </table>
        </div>

        <div className="table-footer">
          Showing {loading ? 0 : filteredFloors.length} of{" "}
          {floors.length} floors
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
                    ? "Edit Parking Floor"
                    : "Add New Floor"}
                </h3>

                <p>
                  Enter the floor information below.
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

                {/* Floor Name */}
                <div className="form-group full-width">
                  <label>Floor Name *</label>

                  <input
                    type="text"
                    name="floorName"
                    value={formData.floorName}
                    onChange={handleChange}
                    placeholder="e.g. Ground Floor, First Floor, Basement 1"
                    required
                  />
                </div>

                {/* Parking Location */}
                <div className="form-group full-width">
                  <label>Parking Location *</label>

                  <select
                    name="parkingLocationId"
                    value={formData.parkingLocationId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Select Parking Location
                    </option>

                    {selectableLocations.map((location) => (
                      <option
                        key={location.id}
                        value={location.id}
                      >
                        {location.locationName}
                        {!location.active ? " (Inactive)" : ""}
                      </option>
                    ))}
                  </select>

                  {selectableLocations.length === 0 && (
                    <small>
                      No active parking locations available. Please add or activate a location first.
                    </small>
                  )}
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
                  disabled={saving || selectableLocations.length === 0}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes"
                      : "Add Floor"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default Floors;
