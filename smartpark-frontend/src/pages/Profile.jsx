
import { useEffect, useState } from "react";
import {
    UserRound,
    CarFront,
    CalendarDays,
    History,
    Plus,
    X,
} from "lucide-react";
import api from "../services/api";

export default function Profile({ user }) {
    const [profile, setProfile] = useState(user || {});
    const [vehicles, setVehicles] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [error, setError] = useState("");
    const [vehicleError, setVehicleError] = useState("");
    const [success, setSuccess] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);

    const [vehicleForm, setVehicleForm] = useState({
        vehicleNumber: "",
        vehicleType: "TWO_WHEELER",
        brand: "",
        model: "",
    });

    async function loadVehicles() {
        const response = await api.get("/vehicles");
        setVehicles(response.data || []);
    }

    useEffect(() => {
        let active = true;

        async function loadProfile() {
            const results = await Promise.allSettled([
                api.get("/users/profile"),
                api.get("/vehicles"),
                api.get("/bookings/history"),
            ]);

            if (!active) return;

            const [profileResult, vehicleResult, bookingResult] = results;

            if (profileResult.status === "fulfilled") {
                setProfile(profileResult.value.data);
            }

            if (vehicleResult.status === "fulfilled") {
                setVehicles(vehicleResult.value.data || []);
            }

            if (bookingResult.status === "fulfilled") {
                setBookings(bookingResult.value.data || []);
            } else {
                setError("Booking history is not available right now.");
            }
        }

        loadProfile();

        return () => {
            active = false;
        };
    }, []);

    function handleVehicleChange(e) {
        const { name, value } = e.target;

        setVehicleForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    async function handleVehicleSubmit(e) {
        e.preventDefault();

        setVehicleError("");
        setSuccess("");

        const vehicleData = {
            vehicleNumber: vehicleForm.vehicleNumber.trim().toUpperCase(),
            vehicleType: vehicleForm.vehicleType,
            brand: vehicleForm.brand.trim(),
            model: vehicleForm.model.trim(),
        };

        if (
            !vehicleData.vehicleNumber ||
            !vehicleData.brand ||
            !vehicleData.vehicleType
        ) {
            setVehicleError("Please fill in all required vehicle details.");
            return;
        }

        try {
            setSaving(true);

            await api.post("/vehicles", vehicleData);
            await loadVehicles();

            setVehicleForm({
                vehicleNumber: "",
                vehicleType: "TWO_WHEELER",
                brand: "",
                model: "",
            });

            setShowForm(false);
            setSuccess("Vehicle registered successfully!");
        } catch (err) {
            setVehicleError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to register vehicle. Please check the details and try again."
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="content">
            <div className="page-heading">
                <p className="eyebrow">YOUR ACCOUNT</p>
                <h1>Profile & bookings</h1>
                <p className="muted">
                    Manage your details and view your parking activity.
                </p>
            </div>

            <div className="profile-grid">
                <section className="panel">
                    <div className="profile-title">
                        <span className="profile-avatar">
                            <UserRound />
                        </span>

                        <div>
                            <h2>{profile.name || user?.name || "SmartPark user"}</h2>
                            <p className="muted">
                                {profile.email || user?.email}
                            </p>
                        </div>
                    </div>

                    <div className="summary-line">
                        <span>Phone number</span>
                        <b>{profile.phoneNumber || "Not provided"}</b>
                    </div>

                    <div className="summary-line">
                        <span>Account role</span>
                        <b>{profile.role || "USER"}</b>
                    </div>

                    <div className="summary-line">
                        <span>Account status</span>
                        <b>{profile.active ? "Active" : "Inactive"}</b>
                    </div>
                </section>

                <section className="panel">
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "12px",
                            flexWrap: "wrap",
                            marginBottom: "18px",
                        }}
                    >
                        <h3>
                            <CarFront /> Registered vehicles
                        </h3>

                        <button
                            type="button"
                            className="btn"
                            onClick={() => {
                                setShowForm(!showForm);
                                setVehicleError("");
                                setSuccess("");
                            }}
                        >
                            {showForm ? <X size={16} /> : <Plus size={16} />}
                            {showForm ? "Close" : "Add Vehicle"}
                        </button>
                    </div>

                    {success && (
                        <p className="notice" style={{ marginBottom: "15px" }}>
                            {success}
                        </p>
                    )}

                    {showForm && (
                        <form
                            onSubmit={handleVehicleSubmit}
                            style={{
                                display: "grid",
                                gap: "14px",
                                marginBottom: "22px",
                                padding: "16px",
                                border: "1px solid #e2e8f0",
                                borderRadius: "12px",
                            }}
                        >
                            <h4>Register a new vehicle</h4>

                            {vehicleError && (
                                <p className="notice">{vehicleError}</p>
                            )}

                            <label style={{ display: "grid", gap: "6px" }}>
                                Vehicle Number *
                                <input
                                    type="text"
                                    name="vehicleNumber"
                                    placeholder="Example: TN76AB1234"
                                    value={vehicleForm.vehicleNumber}
                                    onChange={handleVehicleChange}
                                    required
                                    style={inputStyle}
                                />
                            </label>

                            <label style={{ display: "grid", gap: "6px" }}>
                                Vehicle Type *
                                <select
                                    name="vehicleType"
                                    value={vehicleForm.vehicleType}
                                    onChange={handleVehicleChange}
                                    required
                                    style={inputStyle}
                                >
                                    <option value="TWO_WHEELER">
                                        Two Wheeler
                                    </option>
                                    <option value="FOUR_WHEELER">
                                        Four Wheeler
                                    </option>
                                </select>
                            </label>

                            <label style={{ display: "grid", gap: "6px" }}>
                                Brand *
                                <input
                                    type="text"
                                    name="brand"
                                    placeholder="Example: Honda"
                                    value={vehicleForm.brand}
                                    onChange={handleVehicleChange}
                                    required
                                    style={inputStyle}
                                />
                            </label>

                            <label style={{ display: "grid", gap: "6px" }}>
                                Model
                                <input
                                    type="text"
                                    name="model"
                                    placeholder="Example: Activa 6G"
                                    value={vehicleForm.model}
                                    onChange={handleVehicleChange}
                                    style={inputStyle}
                                />
                            </label>

                            <button
                                type="submit"
                                className="btn"
                                disabled={saving}
                            >
                                {saving ? "Registering..." : "Register Vehicle"}
                            </button>
                        </form>
                    )}

                    {vehicles.length ? (
                        vehicles.map((vehicle) => (
                            <div className="list-row" key={vehicle.id}>
                                <b>{vehicle.vehicleNumber}</b>
                                <span>
                                    {vehicle.brand} {vehicle.model} ·{" "}
                                    {vehicle.vehicleType?.replaceAll("_", " ")}
                                </span>
                            </div>
                        ))
                    ) : (
                        <p className="muted">
                            No registered vehicles found. Click Add Vehicle to
                            register your first vehicle.
                        </p>
                    )}
                </section>
            </div>

            <section className="panel history-panel">
                <h3>
                    <History /> Booking history
                </h3>

                {error && <p className="notice">{error}</p>}

                {bookings.length ? (
                    bookings.map((booking) => (
                        <div className="booking-row" key={booking.id}>
                            <span className="history-icon">
                                <CalendarDays />
                            </span>

                            <div>
                                <b>
                                    {booking.bookingReference ||
                                        `Booking #${booking.id}`}
                                </b>

                                <p className="muted">
                                    {booking.startTime
                                        ? new Date(
                                            booking.startTime
                                        ).toLocaleString()
                                        : "Date unavailable"}
                                </p>

                                <p className="muted">
                                    Amount: ₹{booking.totalAmount ?? "—"}
                                </p>
                            </div>

                            <strong>
                                {booking.bookingStatus || "—"}
                            </strong>
                        </div>
                    ))
                ) : (
                    <div className="empty small">
                        Your bookings will appear here after you make a reservation.
                    </div>
                )}
            </section>
        </div>
    );
}

const inputStyle = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    background: "#fff",
    color: "#1e293b",
};
