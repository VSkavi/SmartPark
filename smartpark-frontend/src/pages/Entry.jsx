
import { useState } from "react";
import { CheckCircle2, ScanLine } from "lucide-react";
import api from "../services/api";

export default function Entry({ qrPass, onEntered, onBack }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function enter() {
        setBusy(true);
        setError("");

        try {
            if (!qrPass?.qrToken) {
                throw new Error("QR token is not available. Generate the pass first.");
            }

            // Validate QR token first
            await api.post("/qr/validate", {
                qrToken: qrPass.qrToken,
            });

            // Record vehicle entry
            const response = await api.post("/sessions/entry", {
                qrToken: qrPass.qrToken,
            });

            onEntered(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Entry validation failed."
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="content narrow">
            <div className="page-heading center">
                <p className="eyebrow">PARKING ENTRY</p>
                <h1>Validate your QR pass</h1>
                <p className="muted">
                    Use your generated pass to register entry.
                </p>
            </div>

            <div className="panel center">
                <ScanLine size={54} />

                {error && <p className="error">{error}</p>}

                <button
                    className="btn primary full mt"
                    disabled={busy || !qrPass?.qrToken}
                    onClick={enter}
                >
                    {busy ? "Validating..." : "Validate QR & record entry"}
                </button>

                <button className="text-button" onClick={onBack}>
                    Back to QR pass
                </button>
            </div>
        </div>
    );
}
