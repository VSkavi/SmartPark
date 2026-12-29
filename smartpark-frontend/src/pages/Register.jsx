
import { useState } from "react";
import api from "../services/api";

export default function Register({ onDone }) {
    const [v, setV] = useState({
        name: "",
        email: "",
        phoneNumber: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    function change(e) {
        setV({ ...v, [e.target.name]: e.target.value });
    }

    async function submit(e) {
        e.preventDefault();
        setBusy(true);
        setError("");

        try {
            await api.post("/auth/register", v);
            onDone();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                err.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="auth-page">
            <section className="auth-visual">
                <div className="auth-brand">◉ SMARTPARK</div>

                <div>
                    <p className="eyebrow">
                        WELCOME TO A BETTER PARKING EXPERIENCE
                    </p>
                    <h1>
                        Make every
                        <br /> arrival <em>easier.</em>
                    </h1>
                    <p>Create your account and get started.</p>
                </div>

                <div className="auth-note">
                    Secure · Simple · Seamless
                </div>
            </section>

            <section className="auth-form-wrap">
                <form className="auth-card" onSubmit={submit}>
                    <p className="eyebrow">GET STARTED</p>
                    <h2>Create your account</h2>
                    <p className="muted">
                        A few details and you're ready to go.
                    </p>

                    {[
                        ["name", "Full name", "text"],
                        ["email", "Email address", "email"],
                        ["phoneNumber", "Phone number", "tel"],
                        ["password", "Password (minimum 8 characters)", "password"],
                    ].map(([name, label, type]) => (
                        <div key={name}>
                            <label>{label}</label>
                            <input
                                className="input"
                                name={name}
                                type={type}
                                required
                                minLength={name === "password" ? 8 : undefined}
                                value={v[name]}
                                onChange={change}
                            />
                        </div>
                    ))}

                    {error && <div className="error">{error}</div>}

                    <button className="btn primary full" disabled={busy}>
                        {busy ? "Creating..." : "Create account"}
                    </button>

                    <p className="auth-switch">
                        Already registered?{" "}
                        <button type="button" onClick={onDone}>
                            Sign in
                        </button>
                    </p>
                </form>
            </section>
        </div>
    );
}
