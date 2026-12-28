
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Layers3,
  Building2,
  CheckCircle2,
  CircleAlert,
} from "lucide-react";

import {
  getAllZones,
  addZone,
  updateZone,
  deleteZone,
  getAllFloors,
} from "../services/api";

function Zones() {
  const [zones, setZones] = useState([]);
  const [floors, setFloors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingZone, setEditingZone] = useState(null);

  const [formData, setFormData] = useState({
    zoneName: "",
    parkingFloorId: "",
  });

  const [error, setError] = useState("");

  // Fetch zones and floors
  const fetchData = async () => {
    try {
      setLoading(true);

      const [zonesResponse, floorsResponse] = await Promise.all([
        getAllZones(),
        getAllFloors(),
      ]);

      setZones(zonesResponse.data);
      setFloors(floorsResponse.data);
    } catch (err) {
      console.error("Error fetching zones:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load zones. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Search zones
  const filteredZones = useMemo(() => {
    return zones.filter((zone) => {
      const search = searchTerm.toLowerCase();

      return (
        zone.zoneName?.toLowerCase().includes(search) ||
        zone.parkingFloorName?.toLowerCase().includes(search)
      );
    });
  }, [zones, searchTerm]);

  // Statistics
  const usedFloors = new Set(
    zones.map((zone) => zone.parkingFloorId)
  ).size;

  // Open add modal
  const handleAdd = () => {
    setEditingZone(null);
    setFormData({
      zoneName: "",
      parkingFloorId: "",
    });
    setError("");
    setShowModal(true);
  };

  // Open edit modal
  const handleEdit = (zone) => {
    setEditingZone(zone);

    setFormData({
      zoneName: zone.zoneName,
      parkingFloorId: String(zone.parkingFloorId),
    });

    setError("");
    setShowModal(true);
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save zone
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.zoneName.trim()) {
      setError("Please enter a zone name.");
      return;
    }

    if (!formData.parkingFloorId) {
      setError("Please select a parking floor.");
      return;
    }

    const payload = {
      zoneName: formData.zoneName.trim(),
      parkingFloorId: Number(formData.parkingFloorId),
    };

    try {
      if (editingZone) {
        await updateZone(editingZone.id, payload);
      } else {
        await addZone(payload);
      }

      setShowModal(false);
      setEditingZone(null);

      await fetchData();
    } catch (err) {
      console.error("Error saving zone:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Unable to save zone. Please try again."
      );
    }
  };

  // Delete zone
  const handleDelete = async (zone) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${zone.zoneName}"?`
    );

    if (!confirmed) return;

    try {
      await deleteZone(zone.id);
      await fetchData();
    } catch (err) {
      console.error("Error deleting zone:", err);

      window.alert(
        err.response?.data?.message ||
          "Unable to delete zone. Please try again."
      );
    }
  };

  return (
    <div className="locations-page">
      {/* Page Header */}
      <div className="page-intro">
        <div>
          <h1>Parking Zones</h1>
          <p>Manage parking zones within your parking floors.</p>
        </div>

        <button className="primary-button" onClick={handleAdd}>
          <Plus size={18} />
          Add Zone
        </button>
      </div>

      {/* Statistics */}
      <div className="location-stats">
        <div className="location-stat-card">
          <div className="stat-icon">
            <Layers3 size={22} />
          </div>
          <div>
            <p>Total Zones</p>
            <h2>{zones.length}</h2>
          </div>
        </div>

        <div className="location-stat-card">
          <div className="stat-icon">
            <Building2 size={22} />
          </div>
          <div>
            <p>Available Floors</p>
            <h2>{floors.length}</h2>
          </div>
        </div>

        <div className="location-stat-card">
          <div className="stat-icon">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p>Floors With Zones</p>
            <h2>{usedFloors}</h2>
          </div>
        </div>
      </div>

      {/* Zones Table */}
      <div className="locations-table-card">
        <div className="table-toolbar">
          <div>
            <h2>All Parking Zones</h2>
            <p>View and manage your parking zones.</p>
          </div>

          <div className="table-controls">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search zones..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="empty-table">
            <p>Loading zones...</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="locations-table">
              <thead>
                <tr>
                  <th>Zone ID</th>
                  <th>Zone Name</th>
                  <th>Parking Floor</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredZones.length > 0 ? (
                  filteredZones.map((zone) => (
                    <tr key={zone.id}>
                      <td>#{zone.id}</td>

                      <td>
                        <div className="location-name-cell">
                          <div className="location-table-icon">
                            <Layers3 size={18} />
                          </div>
                          <span>{zone.zoneName}</span>
                        </div>
                      </td>

                      <td>
                        <div className="address-cell">
                          <Building2 size={16} />
                          <span>{zone.parkingFloorName}</span>
                        </div>
                      </td>

                      <td>
                        <div className="action-buttons">
                          <button
                            className="edit-button"
                            title="Edit Zone"
                            onClick={() => handleEdit(zone)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="delete-button"
                            title="Delete Zone"
                            onClick={() => handleDelete(zone)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="empty-table">
                      {searchTerm
                        ? "No matching zones found."
                        : "No zones available. Add your first parking zone!"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="location-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>{editingZone ? "Edit Zone" : "Add New Zone"}</h2>
                <p>
                  {editingZone
                    ? "Update parking zone details."
                    : "Enter the details for your new parking zone."}
                </p>
              </div>

              <button
                className="close-modal-button"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Zone Name *</label>
                  <input
                    type="text"
                    name="zoneName"
                    placeholder="Enter zone name"
                    value={formData.zoneName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>Parking Floor *</label>
                  <select
                    name="parkingFloorId"
                    value={formData.parkingFloorId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Parking Floor</option>

                    {floors.map((floor) => (
                      <option key={floor.id} value={floor.id}>
                        {floor.floorName}
                        {floor.parkingLocationName
                          ? ` — ${floor.parkingLocationName}`
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <div className="form-error">
                  <CircleAlert size={16} />
                  <span>{String(error)}</span>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  {editingZone ? "Update Zone" : "Save Zone"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Zones;
