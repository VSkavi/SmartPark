
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useNavigate,
  Link,
} from "react-router-dom";

import { LogOut, ParkingCircle } from "lucide-react";

// Existing Admin Components
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Locations from "./pages/Locations";
import Floors from "./pages/Floors";
import Zones from "./pages/Zones";
import Slots from "./pages/Slots";
import Users from "./pages/Users";
import Vehicles from "./pages/Vehicles";
import Bookings from "./pages/Bookings";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";
import AdminLogin from "./pages/AdminLogin";

// User Components
import Register from "./pages/Register";
import UserHome from "./pages/UserHome";
import UserLocations from "./pages/UserLocations";
import UserBooking from "./pages/UserBooking";
import UserPayment from "./pages/UserPayment";
import QRPass from "./pages/QRPass";
import Entry from "./pages/Entry";
import Exit from "./pages/Exit";
import Receipt from "./pages/Receipt";
import Profile from "./pages/Profile";

import "./App.css";
import "./styles/user-scoped.css";

// Protect Admin Routes
function ProtectedRoute() {
  const token = sessionStorage.getItem("token");
  const role = sessionStorage.getItem("role");

  if (!token || role !== "ADMIN") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

// Protect User Routes
function UserProtectedRoute({ user }) {
  const token = sessionStorage.getItem("token");
  const role = sessionStorage.getItem("role");

  if (!token || role !== "USER" || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("spUser") || "null");
    } catch {
      return null;
    }
  });

  const [place, setPlace] = useState(null);
  const [booking, setBooking] = useState(null);
  const [payment, setPayment] = useState(null);
  const [qr, setQr] = useState(null);
  const [session, setSession] = useState(null);

  const navigate = useNavigate();

  // User Login
  function handleUserLogin(userData) {
    setUser(userData);
    sessionStorage.setItem("spUser", JSON.stringify(userData));
    navigate("/user/home");
  }

  // User Logout
  function handleUserLogout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
    sessionStorage.removeItem("email");
    sessionStorage.removeItem("spUser");

    setUser(null);
    setPlace(null);
    setBooking(null);
    setPayment(null);
    setQr(null);
    setSession(null);

    navigate("/login");
  }

  return (
    <Routes>
      {/* Common User / Admin Login */}
      <Route
        path="/login"
        element={<AdminLogin onUserLogin={handleUserLogin} />}
      />

      {/* Old User Login URL Redirect */}
      <Route
        path="/user/login"
        element={<Navigate to="/login" replace />}
      />

      {/* User Registration */}
      <Route
        path="/user/register"
        element={
          <div className="user-app">
            <Register onDone={() => navigate("/login")} />
          </div>
        }
      />

      {/* Protected Admin Panel */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />

          <Route path="/locations" element={<Locations />} />
          <Route path="/floors" element={<Floors />} />
          <Route path="/zones" element={<Zones />} />
          <Route path="/slots" element={<Slots />} />

          <Route path="/users" element={<Users />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/reports" element={<Reports />} />
        </Route>
      </Route>

      {/* Protected User Panel */}
      <Route element={<UserProtectedRoute user={user} />}>
        <Route
          element={
            <UserShell
              user={user}
              logout={handleUserLogout}
            />
          }
        >
          <Route
            path="/user/home"
            element={
              <UserHome
                user={user}
                onBook={() => navigate("/user/locations")}
                onHistory={() => navigate("/user/profile")}
              />
            }
          />

          <Route
            path="/user/locations"
            element={
              <UserLocations
                onSelect={(selectedPlace) => {
                  setPlace(selectedPlace);
                  navigate("/user/booking");
                }}
              />
            }
          />

          <Route
            path="/user/booking"
            element={
              <UserBooking
                place={place}
                onCreated={(createdBooking) => {
                  setBooking(createdBooking);
                  navigate("/user/payment");
                }}
              />
            }
          />

          <Route
            path="/user/payment"
            element={
              <UserPayment
                booking={booking}
                onPaid={(paidPayment) => {
                  setPayment(paidPayment);
                  navigate("/user/qr");
                }}
              />
            }
          />

          <Route
            path="/user/qr"
            element={
              <QRPass
                booking={booking}
                payment={payment}
                onContinue={(pass) => {
                  setQr(pass);
                  navigate("/user/entry");
                }}
              />
            }
          />

          <Route
            path="/user/entry"
            element={
              <Entry
                qrPass={qr}
                onBack={() => navigate("/user/qr")}
                onEntered={(parkingSession) => {
                  setSession(parkingSession);
                  navigate("/user/exit");
                }}
              />
            }
          />

          <Route
            path="/user/exit"
            element={
              <Exit
                booking={booking}
                onExited={(parkingSession) => {
                  setSession(parkingSession);
                  navigate("/user/receipt");
                }}
              />
            }
          />

          <Route
            path="/user/receipt"
            element={
              <Receipt
                payment={payment}
                session={session}
                booking={booking}
              />
            }
          />

          <Route
            path="/user/profile"
            element={<Profile user={user} />}
          />
        </Route>
      </Route>

      {/* Default Route */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

// User Panel Layout
function UserShell({ user, logout }) {
  return (
    <div className="user-app">
      <div className="app-shell">
        <header className="topbar">
          <Link className="brand" to="/user/home">
            <span className="brand-icon">
              <ParkingCircle />
            </span>

            <span>
              Smart<span>Park</span>
              <small>SMART PARKING, SIMPLIFIED</small>
            </span>
          </Link>

          <nav>
            <Link to="/user/home">Home</Link>
            <Link to="/user/locations">Find Parking</Link>
            <Link to="/user/profile">My Bookings</Link>
          </nav>

          <div className="user-menu">
            <span>{user?.name || user?.email || "User"}</span>

            <button className="btn outline" onClick={logout}>
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        </header>

        <main>
          <Outlet />
        </main>

        <footer>
          © 2026 SmartPark · Find your space, park with confidence.
        </footer>
      </div>
    </div>
  );
}

export default function AppWrapper() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}
