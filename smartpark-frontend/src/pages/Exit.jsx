
import { useState } from "react";
import { LogOut } from "lucide-react";
import api from "../services/api";

export default function Exit({ booking, onExited }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function exit() {
        if (!booking?.id) {
            setError("Booking information is not available.");
            return;
        }

        setBusy(true);
        setError("");

        try {
            const response = await api.post("/sessions/exit", {
                bookingId: Number(booking.id),
            });

            onExited(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not record exit. Please check the parking session."
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="content narrow">
            <div className="page-heading center">
                <p className="eyebrow">PARKING EXIT</p>
                <h1>Complete your parking session</h1>
                <p className="muted">
                    Booking {booking?.bookingReference || booking?.id || "—"}
                </p>
            </div>

            <div className="panel center">
                <LogOut size={48} />

                {error && <p className="error">{error}</p>}

                <button
                    className="btn primary full mt"
                    onClick={exit}
                    disabled={busy || !booking?.id}
                >
                    {busy ? "Updating session..." : "Record exit"}
                </button>
            </div>
        </div>
    );
}
