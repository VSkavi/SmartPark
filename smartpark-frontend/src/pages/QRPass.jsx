
import { useEffect, useState } from "react";
import { QrCode, Download, CheckCircle2 } from "lucide-react";
import api from "../services/api";

export default function QRPass({ booking, payment, onContinue }) {
    const [pass, setPass] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!booking?.id) {
            setPass(null);
            return;
        }

        let active = true;

        async function generateQR() {
            setLoading(true);
            setError("");

            try {
                const response = await api.post("/qr/generate", {
                    bookingId: Number(booking.id),
                });

                if (active) {
                    setPass(response.data);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to generate your parking QR pass."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        generateQR();

        return () => {
            active = false;
        };
    }, [booking?.id]);

    const img = pass?.qrImage
        ? pass.qrImage.startsWith("data:")
            ? pass.qrImage
            : `data:image/png;base64,${pass.qrImage}`
        : null;

    return (
        <div className="content narrow">
            <div className="page-heading center">
                <p className="eyebrow">YOU'RE ALL SET</p>
                <h1>Your parking pass</h1>
                <p className="muted">
                    Show this QR pass at the parking entry point.
                </p>
            </div>

            <div className="pass-card">
                <div className="pass-head">
                    <CheckCircle2 />
                    <span>Booking confirmed</span>
                </div>

                <div className="qr-area">
                    {img ? (
                        <img src={img} alt="SmartPark parking QR pass" />
                    ) : (
                        <QrCode size={118} strokeWidth={1.2} />
                    )}
                </div>

                {loading && <p className="muted">Generating your QR pass...</p>}
                {error && <p className="error">{error}</p>}

                <h2>{booking?.place?.name || "SmartPark"}</h2>

                <p className="muted">
                    Booking {booking?.bookingReference || booking?.id || "—"}
                </p>

                <div className="pass-details">
                    <span>
                        Slot <b>{booking?.slotNumber || booking?.parkingSlotId || "—"}</b>
                    </span>

                    <span>
                        Payment <b>{payment?.paymentStatus || "Paid"}</b>
                    </span>
                </div>

                {pass?.qrToken && (
                    <p className="tiny">Pass token: {pass.qrToken}</p>
                )}

                {pass?.expiryTime && (
                    <p className="tiny">
                        Expires: {new Date(pass.expiryTime).toLocaleString()}
                    </p>
                )}

                <button
                    className="btn outline full"
                    onClick={() => {
                        if (img) {
                            const a = document.createElement("a");
                            a.href = img;
                            a.download = "SmartPark-QR.png";
                            a.click();
                        }
                    }}
                    disabled={!img}
                >
                    <Download size={16} />
                    Download QR pass
                </button>

                <button
                    className="btn primary full mt"
                    onClick={() => onContinue?.(pass)}
                    disabled={!pass?.qrToken}
                >
                    Continue to entry
                </button>
            </div>
        </div>
    );
}
