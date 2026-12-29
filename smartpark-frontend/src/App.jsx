
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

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

import "./App.css";

// Protect admin routes
function ProtectedRoute() {
  const token = sessionStorage.getItem("token");
  const role = sessionStorage.getItem("role");

  if (!token || role !== "ADMIN") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Login Page */}
        <Route path="/login" element={<AdminLogin />} />

        {/* Protected Admin Pages */}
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

        {/* Unknown URLs */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;