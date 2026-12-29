
import { useState } from "react";
import {
    CreditCard,
    Smartphone,
    Wallet,
    ShieldCheck,
} from "lucide-react";
import api from "../services/api";

export default function Payment({ booking, onPaid }) {
    const [method, setMethod] = useState("UPI");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    if (!booking) {
        return (
            <div className="content empty">
                No confirmed booking found. Start from Find Parking.
            </div>
        );
    }

    async function pay() {
        setBusy(true);
        setError("");

        try {
            const response = await api.post("/payments/mock", {
                bookingId: Number(booking.id),
                paymentMethod: method,
                simulateSuccess: true,
            });

            onPaid(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Payment failed. Please try again."
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="content narrow">
            <div className="page-heading">
                <p className="eyebrow">SECURE CHECKOUT</p>
                <h1>Complete your payment</h1>
                <p className="muted">
                    Your parking reservation is almost ready.
                </p>
            </div>

            <div className="panel">
                <h3>Booking summary</h3>

                <div className="summary-line">
                    <span>Booking reference</span>
                    <b>{booking.bookingReference || `SP-${booking.id}`}</b>
                </div>

                <div className="summary-line">
                    <span>Location</span>
                    <b>{booking.place?.name || "SmartPark location"}</b>
                </div>

                <div className="summary-line">
                    <span>Slot</span>
                    <b>{booking.slotNumber || booking.parkingSlotId}</b>
                </div>

                <div className="summary-line total">
                    <span>Total amount</span>
                    <b>₹{booking.totalAmount ?? "—"}</b>
                </div>

                <h3 className="mt">Choose payment method</h3>

                <div className="payment-options">
                    {[
                        ["UPI", Smartphone],
                        ["CARD", CreditCard],
                        ["CASH", Wallet],
                    ].map(([m, Icon]) => (
                        <button
                            type="button"
                            className={
                                method === m
                                    ? "payment-option selected"
                                    : "payment-option"
                            }
                            onClick={() => setMethod(m)}
                            key={m}
                            disabled={busy}
                        >
                            <Icon />
                            <b>{m}</b>
                        </button>
                    ))}
                </div>

                {error && <div className="error">{error}</div>}

                <button
                    className="btn primary full mt"
                    onClick={pay}
                    disabled={busy}
                >
                    {busy
                        ? "Processing…"
                        : `Pay ₹${booking.totalAmount ?? ""}`}
                </button>

                <p className="secure-note">
                    <ShieldCheck size={15} />
                    Mock payment only — no real money is charged.
                </p>
            </div>
        </div>
    );
}
