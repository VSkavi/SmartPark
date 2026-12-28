
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ParkingSquare,
  Layers3,
  Building2,
  CircleAlert,
} from "lucide-react";

import {
  getAllSlots,
  addSlot,
  updateSlot,
  deleteSlot,
  getAllZones,
} from "../services/api";

function Slots() {
  const [slots, setSlots] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    slotNumber: "",
    vehicleType: "",
    slotStatus: "",
    parkingZoneId: "",
  });

  // Fetch slots and zones
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [slotsResponse, zonesResponse] = await Promise.all([
        getAllSlots(),
        getAllZones(),
      ]);

      setSlots(slotsResponse.data);
      setZones(zonesResponse.data);
    } catch (err) {
      console.error("Error fetching parking slots:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load parking slots. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Search and filter
  const filteredSlots = useMemo(() => {
    return slots.filter((slot) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        slot.slotNumber?.toLowerCase().includes(search) ||
        slot.vehicleType?.toLowerCase().includes(search) ||
        slot.slotStatus?.toLowerCase().includes(search) ||
        slot.parkingZoneName?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "ALL" ||
        slot.slotStatus?.toUpperCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [slots, searchTerm, statusFilter]);

  const usedZones = new Set(
    slots.map((slot) => slot.parkingZoneId)
  ).size;

  // Open add modal
  const handleAdd = () => {
    setEditingSlot(null);
    setFormData({
      slotNumber: "",
      vehicleType: "",
      slotStatus: "",
      parkingZoneId: "",
    });
    setError("");
    setShowModal(true);
  };

  // Open edit modal
  const handleEdit = (slot) => {
    setEditingSlot(slot);

    setFormData({
      slotNumber: slot.slotNumber || "",
      vehicleType: slot.vehicleType || "",
      slotStatus: slot.slotStatus || "",
      parkingZoneId: String(slot.parkingZoneId || ""),
    });

    setError("");
    setShowModal(true);
  };

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save slot
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.slotNumber.trim() ||
      !formData.vehicleType.trim() ||
      !formData.slotStatus.trim() ||
      !formData.parkingZoneId
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const payload = {
      slotNumber: formData.slotNumber.trim(),
      vehicleType: formData.vehicleType.trim(),
      slotStatus: formData.slotStatus.trim(),
      parkingZoneId: Number(formData.parkingZoneId),
    };

    try {
      setSaving(true);

      if (editingSlot) {
        await updateSlot(editingSlot.id, payload);
      } else {
        await addSlot(payload);
      }

      setShowModal(false);
      setEditingSlot(null);
      await fetchData();
    } catch (err) {
      console.error("Error saving parking slot:", err);

      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
              "Unable to save parking slot. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Permanently delete slot
  const handleDelete = async (slot) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete slot "${slot.slotNumber}"?`
    );

    if (!confirmed) return;

    try {
      await deleteSlot(slot.id);
      await fetchData();
    } catch (err) {
      console.error("Error deleting parking slot:", err);

      window.alert(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
              "Unable to delete parking slot."
      );
    }
  };

  return (
    <div className="locations-page">
      {/* Page Header */}
      <div className="page-intro">
        <div>
          <h1>Parking Slots</h1>
          <p>Manage parking slots across your parking zones.</p>
        </div>

        <button
          className="primary-button"
          onClick={handleAdd}
          disabled={zones.length === 0}
          title={
            zones.length === 0
              ? "Create a parking zone first"
              : "Add parking slot"
          }
        >
          <Plus size={18} />
          Add Slot
        </button>
      </div>

      {/* Statistics */}
      <div className="location-stats">
        <div className="location-stat-card">
          <div className="stat-icon">
            <ParkingSquare size={22} />
          </div>
          <div>
            <p>Total Slots</p>
            <h2>{slots.length}</h2>
          </div>
        </div>

        <div className="location-stat-card">
          <div className="stat-icon">
            <Layers3 size={22} />
          </div>
          <div>
            <p>Available Zones</p>
            <h2>{zones.length}</h2>
          </div>
        </div>

        <div className="location-stat-card">
          <div className="stat-icon">
            <Building2 size={22} />
          </div>
          <div>
            <p>Zones With Slots</p>
            <h2>{usedZones}</h2>
          </div>
        </div>
      </div>

      {/* Slots Table */}
      <div className="locations-table-card">
        <div className="table-toolbar">
          <div>
            <h2>All Parking Slots</h2>
            <p>View and manage your parking slot details.</p>
          </div>

          <div className="table-controls">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search slots..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              {[...new Set(
                slots.map((slot) => slot.slotStatus).filter(Boolean)
              )].map((status) => (
                <option key={status} value={status.toUpperCase()}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="empty-table">
            <p>Loading parking slots...</p>
          </div>
        ) : error && slots.length === 0 ? (
          <div className="empty-table">
            <p>{error}</p>
            <button className="primary-button" onClick={fetchData}>
              Retry
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="locations-table">
              <thead>
                <tr>
                  <th>Slot ID</th>
                  <th>Slot Number</th>
                  <th>Vehicle Type</th>
                  <th>Parking Zone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSlots.length > 0 ? (
                  filteredSlots.map((slot) => (
                    <tr key={slot.id}>
                      <td>#{slot.id}</td>

                      <td>
                        <div className="location-name-cell">
                          <div className="location-table-icon">
                            <ParkingSquare size={18} />
                          </div>
                          <span>{slot.slotNumber}</span>
                        </div>
                      </td>

                      <td>{slot.vehicleType}</td>

                      <td>
                        <div className="address-cell">
                          <Layers3 size={16} />
                          <span>{slot.parkingZoneName}</span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            slot.slotStatus?.toLowerCase() === "available"
                              ? "active"
                              : slot.slotStatus?.toLowerCase() === "occupied"
                                ? "inactive"
                                : ""
                          }`}
                        >
                          {slot.slotStatus}
                        </span>
                      </td>

                      <td>
                        <div className="action-buttons">
                          <button
                            className="edit-button"
                            title="Edit Slot"
                            onClick={() => handleEdit(slot)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="delete-button"
                            title="Delete Slot"
                            onClick={() => handleDelete(slot)}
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
                      {searchTerm || statusFilter !== "ALL"
                        ? "No matching parking slots found."
                        : "No parking slots available. Add your first slot!"}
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
          onClick={() => !saving && setShowModal(false)}
        >
          <div
            className="location-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>{editingSlot ? "Edit Parking Slot" : "Add New Slot"}</h2>
                <p>
                  {editingSlot
                    ? "Update the parking slot details."
                    : "Enter the details for your new parking slot."}
                </p>
              </div>

              <button
                className="close-modal-button"
                onClick={() => setShowModal(false)}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Slot Number *</label>
                  <input
                    type="text"
                    name="slotNumber"
                    placeholder="Example: TW-002"
                    value={formData.slotNumber}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Vehicle Type *</label>
                  <input
                    type="text"
                    name="vehicleType"
                    placeholder="Example: TWO_WHEELER"
                    value={formData.vehicleType}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Slot Status *</label>
                  <input
                    type="text"
                    name="slotStatus"
                    placeholder="Example: ACTIVE"
                    value={formData.slotStatus}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Parking Zone *</label>
                  <select
                    name="parkingZoneId"
                    value={formData.parkingZoneId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Parking Zone</option>

                    {zones.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.zoneName}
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
                    : editingSlot
                      ? "Update Slot"
                      : "Save Slot"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Slots;
