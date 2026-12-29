
import { useEffect, useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import api from "../services/api";

const getLocalDateTime = (date) => {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset)
        .toISOString()
        .slice(0, 16);
};

export default function Booking({ place, onCreated }) {
    const [vehicles, setVehicles] = useState([]);
    const [vehicleId, setVehicleId] = useState("");

    const [vehicle, setVehicle] = useState({
        vehicleNumber: "",
        vehicleType: "FOUR_WHEELER",
        brand: "",
        model: "",
    });

    const [add, setAdd] = useState(false);
    const [floorId, setFloorId] = useState("");
    const [zoneId, setZoneId] = useState("");
    const [slotId, setSlotId] = useState("");

    const [start, setStart] = useState(() =>
        getLocalDateTime(new Date(Date.now() + 3600000))
    );

    const [end, setEnd] = useState(() =>
        getLocalDateTime(new Date(Date.now() + 7200000))
    );

    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    // Load vehicles belonging to the logged-in user
    useEffect(() => {
        async function loadVehicles() {
            try {
                const response = await api.get("/vehicles");

                const data = Array.isArray(response.data)
                    ? response.data
                    : [];

                setVehicles(data);

                if (data.length > 0) {
                    setVehicleId(String(data[0].id));
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Could not load your registered vehicles."
                );
            }
        }

        loadVehicles();
    }, []);

    const floors = place?.floors || [];

    const floor = floors.find(
        (x) => String(x.id) === String(floorId)
    );

    const zones = floor?.zones || [];

    const zone = zones.find(
        (x) => String(x.id) === String(zoneId)
    );

    const slots = (zone?.slots || []).filter(
        (s) =>
            String(s.slotStatus).toUpperCase() === "ACTIVE"
    );

    // Reset floor selection when location changes
    useEffect(() => {
        if (floors.length > 0) {
            setFloorId(String(floors[0].id));
        } else {
            setFloorId("");
        }

        setZoneId("");
        setSlotId("");
    }, [place?.id]);

    // Reset zone selection when floor changes
    useEffect(() => {
        if (zones.length > 0) {
            setZoneId(String(zones[0].id));
        } else {
            setZoneId("");
        }

        setSlotId("");
    }, [floorId, place?.id]);

    // Reset slot selection when zone changes
    useEffect(() => {
        if (slots.length > 0) {
            setSlotId(String(slots[0].id));
        } else {
            setSlotId("");
        }
    }, [zoneId, floorId, place?.id]);

    const selectedSlot = useMemo(
        () =>
            slots.find(
                (s) => String(s.id) === String(slotId)
            ),
        [slots, slotId]
    );

    if (!place) {
        return (
            <div className="content empty">
                Choose a parking location first.
            </div>
        );
    }

    async function submit(e) {
        e.preventDefault();

        setError("");
        setBusy(true);

        try {
            let selectedVehicleId = vehicleId;

            // Register a new vehicle if requested
            if (add) {
                if (
                    !vehicle.vehicleNumber.trim() ||
                    !vehicle.vehicleType ||
                    !vehicle.brand.trim()
                ) {
                    throw new Error(
                        "Please enter the vehicle number, type and brand."
                    );
                }

                const response = await api.post(
                    "/vehicles",
                    vehicle
                );

                selectedVehicleId = String(response.data.id);

                setVehicles((previous) => [
                    ...previous,
                    response.data,
                ]);
            }

            if (!selectedVehicleId) {
                throw new Error(
                    "Please add or select a registered vehicle."
                );
            }

            if (!selectedSlot) {
                throw new Error(
                    "Please select an active parking slot."
                );
            }

            if (!start || !end) {
                throw new Error(
                    "Please select the booking start and end times."
                );
            }

            const toLocalDateTime = (value) =>
                value.length === 16 ? `${value}:00` : value;

            const bookingData = {
                vehicleId: Number(selectedVehicleId),
                parkingSlotId: Number(selectedSlot.id),
                startTime: toLocalDateTime(start),
                endTime: toLocalDateTime(end),
            };

            if (
                new Date(bookingData.startTime) <= new Date()
            ) {
                throw new Error(
                    "Booking start time must be in the future."
                );
            }

            if (
                new Date(bookingData.startTime) >=
                new Date(bookingData.endTime)
            ) {
                throw new Error(
                    "End time must be later than start time."
                );
            }

            // Check slot availability
            const availability = await api.get(
                "/bookings/check-availability",
                {
                    params: {
                        parkingSlotId: bookingData.parkingSlotId,
                        startTime: bookingData.startTime,
                        endTime: bookingData.endTime,
                    },
                }
            );

            if (!availability.data?.available) {
                throw new Error(
                    availability.data?.message ||
                    "This parking slot is not available for the selected time."
                );
            }

            // Create booking using JWT authentication
            const response = await api.post(
                "/bookings",
                bookingData
            );

            onCreated({
                ...response.data,
                vehicleId: selectedVehicleId,
                parkingSlotId: selectedSlot.id,
                slotNumber: selectedSlot.slotNumber,
                place: {
                    name: place.locationName,
                    address: place.address,
                },
            });
        } catch (err) {
            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message ||
                    err.message ||
                    "Booking failed. Please try again."
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="content narrow">
            <div className="page-heading">
                <p className="eyebrow">RESERVE YOUR SPACE</p>
                <h1>Confirm your parking</h1>
                <p className="muted">
                    Select an actual floor, zone, active slot and vehicle.
                </p>
            </div>

            <div className="booking-location">
                <img src={place.image} alt="" />

                <div>
                    <span className="tag">{place.type}</span>
                    <h3>{place.locationName}</h3>

                    <p className="muted">
                        <MapPin size={14} />
                        {place.address}
                    </p>
                </div>
            </div>

            <form className="panel form-grid" onSubmit={submit}>
                <div className="field">
                    <label>Parking floor</label>

                    <select
                        value={floorId}
                        onChange={(e) => setFloorId(e.target.value)}
                        required
                    >
                        <option value="">Choose floor</option>

                        {floors.map((f) => (
                            <option key={f.id} value={f.id}>
                                {f.floorName}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="field">
                    <label>Parking zone</label>

                    <select
                        value={zoneId}
                        onChange={(e) => setZoneId(e.target.value)}
                        required
                        disabled={!zones.length}
                    >
                        <option value="">Choose zone</option>

                        {zones.map((z) => (
                            <option key={z.id} value={z.id}>
                                {z.zoneName}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="field span2">
                    <label>Available parking slot</label>

                    <select
                        value={slotId}
                        onChange={(e) => setSlotId(e.target.value)}
                        required
                        disabled={!slots.length}
                    >
                        <option value="">Choose active slot</option>

                        {slots.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.slotNumber} · {s.vehicleType} · ID {s.id}
                            </option>
                        ))}
                    </select>

                    <small>
                        The selected database ID is sent as parkingSlotId.
                    </small>
                </div>

                <div className="field">
                    <label>Start time</label>

                    <input
                        type="datetime-local"
                        value={start}
                        min={getLocalDateTime(new Date())}
                        onChange={(e) => setStart(e.target.value)}
                        required
                    />
                </div>

                <div className="field">
                    <label>End time</label>

                    <input
                        type="datetime-local"
                        value={end}
                        min={start}
                        onChange={(e) => setEnd(e.target.value)}
                        required
                    />
                </div>

                <div className="field span2">
                    <label>Vehicle</label>

                    {vehicles.length > 0 && !add ? (
                        <select
                            value={vehicleId}
                            onChange={(e) => setVehicleId(e.target.value)}
                            required
                        >
                            {vehicles.map((v) => (
                                <option key={v.id} value={v.id}>
                                    {v.vehicleNumber} · {v.brand || ""}{" "}
                                    {v.model || ""}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <div className="vehicle-fields">
                            {[
                                ["vehicleNumber", "Registration number"],
                                ["brand", "Brand"],
                                ["model", "Model"],
                            ].map(([key, label]) => (
                                <input
                                    key={key}
                                    className="input"
                                    placeholder={label}
                                    value={vehicle[key]}
                                    onChange={(e) =>
                                        setVehicle({
                                            ...vehicle,
                                            [key]: e.target.value,
                                        })
                                    }
                                    required={
                                        add && key !== "model"
                                    }
                                />
                            ))}

                            <select
                                value={vehicle.vehicleType}
                                onChange={(e) =>
                                    setVehicle({
                                        ...vehicle,
                                        vehicleType: e.target.value,
                                    })
                                }
                            >
                                <option value="FOUR_WHEELER">
                                    Four Wheeler
                                </option>

                                <option value="TWO_WHEELER">
                                    Two Wheeler
                                </option>
                            </select>
                        </div>
                    )}

                    <button
                        type="button"
                        className="text-button"
                        onClick={() => setAdd(!add)}
                    >
                        {add
                            ? "Choose saved vehicle"
                            : "+ Add a vehicle"}
                    </button>
                </div>

                <div className="price-summary span2">
                    <span>Selected slot</span>

                    <strong>
                        {selectedSlot
                            ? `${selectedSlot.slotNumber} (#${selectedSlot.id})`
                            : "Not selected"}
                    </strong>
                </div>

                {error && (
                    <div className="error span2">{error}</div>
                )}

                <button
                    className="btn primary full span2"
                    disabled={busy || !selectedSlot}
                >
                    {busy
                        ? "Checking availability..."
                        : "Check availability & confirm"}
                </button>
            </form>
        </div>
    );
}
