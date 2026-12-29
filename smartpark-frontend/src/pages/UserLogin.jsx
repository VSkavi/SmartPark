
import { useState } from "react";
import { CarFront, LockKeyhole, Mail } from "lucide-react";
import api from "../services/api";

export default function UserLogin({ onLogin, onRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const { data } = await api.post("/auth/login", {
        email,
        password,
      });

      if (!data.token) {
        throw new Error("Login token was not received.");
      }

      if (data.role?.toUpperCase() !== "USER") {
        throw new Error(
          "This account is not a user account. Please use the admin login."
        );
      }

      const user = {
        email: data.email || email,
        role: data.role,
        name: data.name || email.split("@")[0],
      };

      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("role", data.role);
      sessionStorage.setItem("email", user.email);
      sessionStorage.setItem("spUser", JSON.stringify(user));

      onLogin(user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please check your details."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-brand">
          <CarFront /> SMARTPARK
        </div>

        <div>
          <p className="eyebrow">PARK SMARTER. LIVE BETTER.</p>
          <h1>
            Your parking
            <br /> space is just
            <br />
            <em>one tap away.</em>
          </h1>
          <p>
            Discover convenient parking around the places you visit.
          </p>
        </div>

        <div className="auth-note">Secure · Simple · Seamless</div>
      </section>

      <section className="auth-form-wrap">
        <form className="auth-card" onSubmit={submit}>
          <div className="mobile-mark">
            <CarFront /> SmartPark
          </div>

          <p className="eyebrow">WELCOME BACK</p>
          <h2>Sign in to your account</h2>
          <p className="muted">Enter your details to continue.</p>

          <label>Email address</label>
          <div className="input-icon">
            <Mail />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <label>Password</label>
          <div className="input-icon">
            <LockKeyhole />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          {error && <div className="error">{error}</div>}

          <button className="btn primary full" disabled={busy}>
            {busy ? "Signing in..." : "Sign in"}
          </button>

          <p className="auth-switch">
            New to SmartPark?{" "}
            <button type="button" onClick={onRegister}>
              Create an account
            </button>
          </p>

          <p className="tiny">
            User access only · Admin access is managed separately.
          </p>
        </form>
      </section>
    </div>
  );
}
