
import { useEffect, useMemo, useState } from "react";
import {
    Search,
    MapPin,
    Navigation,
    ArrowRight,
    RefreshCw,
} from "lucide-react";

import {
    getAllLocations,
    getAllFloors,
    getAllZones,
    getAllSlots,
} from "../services/api";

const category = (v) => {
    const s = String(v || "Other").toLowerCase();

    if (s.includes("mall")) return "Mall";
    if (s.includes("airport")) return "Airport";
    if (s.includes("rail") || s.includes("station"))
        return "Railway Station";
    if (s.includes("private")) return "Private Parking";

    return v || "Other";
};

const imageFor = (t) =>
({
    Mall: "https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=1000&q=80",
    Airport:
        "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=80",
    "Railway Station":
        "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1000&q=80",
    "Private Parking":
        "https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1000&q=80",
}[t] ||
    "https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1000&q=80");

export default function Locations({ onSelect }) {
    const [locations, setLocations] = useState([]);
    const [floors, setFloors] = useState([]);
    const [zones, setZones] = useState([]);
    const [slots, setSlots] = useState([]);

    const [q, setQ] = useState("");
    const [type, setType] = useState("All");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    async function load() {
        setLoading(true);
        setMessage("");

        try {
            const [l, f, z, s] = await Promise.all([
                getAllLocations(),
                getAllFloors(),
                getAllZones(),
                getAllSlots(),
            ]);

            setLocations(Array.isArray(l.data) ? l.data : []);
            setFloors(Array.isArray(f.data) ? f.data : []);
            setZones(Array.isArray(z.data) ? z.data : []);
            setSlots(Array.isArray(s.data) ? s.data : []);
        } catch (e) {
            setMessage(
                e.response?.data?.message ||
                "Could not load parking data. Please check the backend and API connection."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    const items = useMemo(
        () =>
            locations
                .filter((x) => x.active !== false)
                .map((loc) => {
                    const fs = floors.filter(
                        (f) =>
                            Number(f.parkingLocationId) === Number(loc.id)
                    );

                    const zs = zones.filter((z) =>
                        fs.some(
                            (f) => Number(f.id) === Number(z.parkingFloorId)
                        )
                    );

                    const ss = slots.filter((s) =>
                        zs.some(
                            (z) => Number(z.id) === Number(s.parkingZoneId)
                        )
                    );

                    return {
                        ...loc,
                        type: category(loc.locationType),
                        image: imageFor(category(loc.locationType)),

                        floors: fs.map((f) => ({
                            ...f,
                            zones: zs
                                .filter(
                                    (z) =>
                                        Number(z.parkingFloorId) === Number(f.id)
                                )
                                .map((z) => ({
                                    ...z,
                                    slots: ss.filter(
                                        (s) =>
                                            Number(s.parkingZoneId) === Number(z.id)
                                    ),
                                })),
                        })),

                        slotCount: ss.filter(
                            (s) =>
                                String(s.slotStatus).toUpperCase() === "ACTIVE"
                        ).length,
                    };
                }),
        [locations, floors, zones, slots]
    );

    const filtered = items.filter(
        (x) =>
            (type === "All" || x.type === type) &&
            `${x.locationName} ${x.address} ${x.locationType}`
                .toLowerCase()
                .includes(q.toLowerCase())
    );

    function locate() {
        if (!navigator.geolocation) {
            setMessage(
                "Location is unavailable in this browser. Search by name or category."
            );
            return;
        }

        navigator.geolocation.getCurrentPosition(
            () =>
                setMessage(
                    "Location permission granted. Parking results below show locations registered in SmartPark."
                ),
            () =>
                setMessage(
                    "Location permission was not granted. You can still search manually."
                )
        );
    }

    return (
        <div className="content">
            <div className="page-heading">
                <p className="eyebrow">FIND YOUR SPACE</p>
                <h1>Explore parking locations</h1>
                <p className="muted">
                    Live locations and slots registered in SmartPark.
                </p>
            </div>

            <div className="search-panel">
                <div className="searchbox">
                    <Search />
                    <input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Search location or address..."
                    />
                </div>

                <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                >
                    <option>All</option>
                    <option>Mall</option>
                    <option>Airport</option>
                    <option>Railway Station</option>
                    <option>Private Parking</option>
                </select>

                <button className="btn outline" onClick={locate}>
                    <Navigation size={17} />
                    Use my location
                </button>

                <button
                    className="btn outline"
                    onClick={load}
                    title="Refresh"
                >
                    <RefreshCw size={16} />
                </button>
            </div>

            {message && <p className="notice">{message}</p>}

            {loading ? (
                <div className="empty">Loading parking locations...</div>
            ) : (
                <>
                    <div className="section-row">
                        <h2>
                            {type === "All"
                                ? "Available locations"
                                : `${type} parking`}
                        </h2>
                        <span>{filtered.length} locations</span>
                    </div>

                    <div className="place-grid">
                        {filtered.map((loc) => (
                            <article className="place-card" key={loc.id}>
                                <img
                                    src={loc.image}
                                    alt={loc.locationName}
                                />

                                <div className="place-body">
                                    <div className="place-top">
                                        <span className="tag">{loc.type}</span>
                                        <span className="distance">
                                            <MapPin size={14} />
                                            {loc.address}
                                        </span>
                                    </div>

                                    <h3>{loc.locationName}</h3>

                                    <p className="muted">
                                        {loc.description || loc.address}
                                    </p>

                                    <div className="place-bottom">
                                        <span>
                                            <b>{loc.slotCount}</b> active slots
                                        </span>
                                        <span>
                                            <b>{loc.floors.length}</b> floors
                                        </span>
                                    </div>

                                    <button
                                        className="btn primary full"
                                        disabled={!loc.slotCount}
                                        onClick={() => onSelect(loc)}
                                    >
                                        Choose parking
                                        <ArrowRight size={16} />
                                    </button>

                                    {!loc.slotCount && (
                                        <small>
                                            No active slots are registered at this location.
                                        </small>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>

                    {!filtered.length && (
                        <div className="empty">
                            No active parking locations match your search.
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
