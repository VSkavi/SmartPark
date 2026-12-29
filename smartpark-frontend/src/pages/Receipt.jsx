
import { useEffect, useState } from "react";
import { Download, Receipt as ReceiptIcon } from "lucide-react";
import api from "../services/api";

export default function Receipt({ payment, session, booking }) {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    const paymentId = payment?.paymentId || payment?.id;

    useEffect(() => {
        if (!paymentId) return;

        let active = true;

        async function loadReceipt() {
            setError("");

            try {
                const response = await api.get(
                    `/payments/${paymentId}/receipt`
                );

                if (active) setData(response.data);
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load the receipt. Available payment details are shown."
                    );
                }
            }
        }

        loadReceipt();

        return () => {
            active = false;
        };
    }, [paymentId]);

    const d = data || payment || {};

    function download() {
        const body = [
            "SMARTPARK PAYMENT RECEIPT",
            "-------------------------",
            `Booking ID: ${d.bookingId || booking?.id || ""}`,
            `Booking Reference: ${d.bookingReference || booking?.bookingReference || ""}`,
            `Payment ID: ${d.paymentId || paymentId || ""}`,
            `Amount: Rs. ${d.amount ?? booking?.totalAmount ?? ""}`,
            `Payment Method: ${d.paymentMethod || ""}`,
            `Status: ${d.paymentStatus || "SUCCESS"}`,
            `Transaction Reference: ${d.transactionReference || ""}`,
            `Payment Date: ${d.paymentDate || ""}`,
            `Entry Time: ${d.entryTime || session?.entryTime || ""}`,
            `Exit Time: ${d.exitTime || session?.exitTime || ""}`,
            `Duration (minutes): ${d.durationMinutes ?? ""}`,
            "-------------------------",
            "Thank you for choosing SmartPark!",
        ].join("\n");

        const blob = new Blob([body], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");

        a.href = url;
        a.download = "SmartPark-Receipt.txt";
        a.click();

        URL.revokeObjectURL(url);
    }

    return (
        <div className="content narrow">
            <div className="page-heading center">
                <p className="eyebrow">PAYMENT COMPLETE</p>
                <h1>Your receipt</h1>
            </div>

            <div className="panel">
                <h3>
                    <ReceiptIcon /> SmartPark payment receipt
                </h3>

                {error && (
                    <p className="notice">
                        {error}
                    </p>
                )}

                <div className="summary-line">
                    <span>Booking ID</span>
                    <b>{d.bookingId || booking?.id || "—"}</b>
                </div>

                <div className="summary-line">
                    <span>Booking Reference</span>
                    <b>{d.bookingReference || booking?.bookingReference || "—"}</b>
                </div>

                <div className="summary-line">
                    <span>Payment ID</span>
                    <b>{d.paymentId || paymentId || "—"}</b>
                </div>

                <div className="summary-line">
                    <span>Amount</span>
                    <b>₹{d.amount ?? booking?.totalAmount ?? "—"}</b>
                </div>

                <div className="summary-line">
                    <span>Payment Method</span>
                    <b>{d.paymentMethod || "—"}</b>
                </div>

                <div className="summary-line">
                    <span>Status</span>
                    <b>{d.paymentStatus || "SUCCESS"}</b>
                </div>

                <div className="summary-line">
                    <span>Transaction Reference</span>
                    <b>{d.transactionReference || "—"}</b>
                </div>

                {d.durationMinutes != null && (
                    <div className="summary-line">
                        <span>Parking Duration</span>
                        <b>{d.durationMinutes} minutes</b>
                    </div>
                )}

                <button
                    className="btn primary full mt"
                    onClick={download}
                >
                    <Download size={16} />
                    Download receipt
                </button>
            </div>
        </div>
    );
}
