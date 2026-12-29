
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./AdminLogin.css";

const ADMIN_EMAILS = ["kavi.test@example.com"];

function AdminLogin({ onUserLogin }) {
  const navigate = useNavigate();

  const [loginType, setLoginType] = useState("USER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (
      loginType === "ADMIN" &&
      !ADMIN_EMAILS.includes(normalizedEmail)
    ) {
      setError(
        "This email is not authorized as an administrator. Please switch to User Login."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email: normalizedEmail,
        password,
      });

      const data = response.data;
      const role = data.role?.toUpperCase();

      if (!data.token) {
        throw new Error("Login token was not received.");
      }

      if (loginType === "ADMIN" && role !== "ADMIN") {
        setError("This account does not have administrator access.");
        return;
      }

      if (loginType === "USER" && role !== "USER") {
        setError(
          "This is an administrator account. Please switch to Admin Login."
        );
        return;
      }

      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("role", role);
      sessionStorage.setItem("email", data.email || normalizedEmail);

      if (role === "ADMIN") {
        sessionStorage.removeItem("spUser");
        navigate("/dashboard");
      } else {
        const user = {
          email: data.email || normalizedEmail,
          role,
          name: data.name || normalizedEmail.split("@")[0],
        };

        sessionStorage.setItem("spUser", JSON.stringify(user));

        if (onUserLogin) {
          onUserLogin(user);
        } else {
          navigate("/user/home");
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  const changeLoginType = (type) => {
    setLoginType(type);
    setError("");
    setPassword("");
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">

        <div className="login-brand-section">
          <div className="brand-logo">
            <div className="brand-icon">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2">
                <path d="M5 20V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v15" />
                <path d="M9 20v-5h6v5" />
                <path d="M9 8h6" />
                <path d="M9 11h6" />
              </svg>
            </div>
            <h1>SmartPark</h1>
          </div>

          <div className="brand-content">
            <span className="brand-tagline">
              SMART PARKING MANAGEMENT
            </span>

            <h2>
              Park Smarter.
              <br />
              <span>Manage Easier.</span>
            </h2>

            <p>
              A smarter way to find parking, manage locations,
              vehicles, bookings and payments.
            </p>
          </div>

          <div className="brand-footer">
            <span>SmartPark</span>
            <span>•</span>
            <span>Secure Parking Management System</span>
          </div>
        </div>

        <div className="login-form-section">
          <div className="login-card">

            <div className="login-heading">
              <span className="login-label">
                WELCOME TO SMARTPARK
              </span>

              <h2>Welcome Back!</h2>

              <p>Select your account type and sign in.</p>
            </div>

            <div className="login-type-selector">
              <button
                type="button"
                className={loginType === "USER" ? "login-type active" : "login-type"}
                onClick={() => changeLoginType("USER")}
              >
                User Login
              </button>

              <button
                type="button"
                className={loginType === "ADMIN" ? "login-type active" : "login-type"}
                onClick={() => changeLoginType("ADMIN")}
              >
                Admin Login
              </button>
            </div>

            <form onSubmit={handleLogin}>
              {error && (
                <div className="login-error">{error}</div>
              )}

              <div className="login-input-group">
                <label htmlFor="email">Email Address</label>

                <div className="login-input-wrapper">
                  <span className="input-icon">
                    <svg viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </span>

                  <input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="login-input-group">
                <label htmlFor="password">Password</label>

                <div className="login-input-wrapper">
                  <span className="input-icon">
                    <svg viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.8">
                      <rect x="4" y="10" width="16" height="11" rx="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>
                  </span>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}
                {!loading && (
                  <span className="login-arrow">→</span>
                )}
              </button>
            </form>

            {loginType === "USER" && (
              <p className="register-link">
                New to SmartPark?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/user/register")}
                >
                  Create an account
                </button>
              </p>
            )}

            {loginType === "ADMIN" && (
              <p className="login-security">
                Secure administrator access only.
              </p>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

export default AdminLogin;
