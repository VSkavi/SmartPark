
import { BrowserRouter, Routes, Route } from "react-router-dom";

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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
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
          <Route path="/login" element={<AdminLogin />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
