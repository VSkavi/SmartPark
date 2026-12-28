
import { useEffect, useState } from "react";

import {
  MapPin,
  Layers,
  Grid2X2,
  CarFront,
  Users,
  CalendarCheck,
  IndianRupee,
  CheckCircle,
  XCircle,
  ParkingSquare,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import API, {
  getAllLocations,
  getAllFloors,
  getAllZones,
  getAllSlots,
} from "../services/api";

import "./AdminDashboard.css";

function Dashboard() {
  const [statistics, setStatistics] = useState({
    locations: 0,
    floors: 0,
    zones: 0,
    slots: 0,
  });

  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    totalVehicles: 0,
    totalBookings: 0,
    totalRevenue: 0,
    availableSlots: 0,
    occupiedSlots: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        adminResponse,
        locationsResponse,
        floorsResponse,
        zonesResponse,
        slotsResponse,
      ] = await Promise.all([
        API.get("/admin/dashboard"),
        getAllLocations(),
        getAllFloors(),
        getAllZones(),
        getAllSlots(),
      ]);

      setAdminStats((prev) => ({
        ...prev,
        ...adminResponse.data,
      }));

      setStatistics({
        locations: locationsResponse.data.length,
        floors: floorsResponse.data.length,
        zones: zonesResponse.data.length,
        slots: slotsResponse.data.length,
      });
    } catch (err) {
      console.error("Dashboard API Error:", err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const summaryCards = [
    {
      title: "Total Users",
      value: adminStats.totalUsers,
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Vehicles",
      value: adminStats.totalVehicles,
      icon: CarFront,
      color: "purple",
    },
    {
      title: "Total Bookings",
      value: adminStats.totalBookings,
      icon: CalendarCheck,
      color: "orange",
    },
    {
      title: "Total Revenue",
      value: `₹${adminStats.totalRevenue}`,
      icon: IndianRupee,
      color: "green",
    },
  ];

  const parkingData = [
    { name: "Available", value: adminStats.availableSlots },
    { name: "Occupied", value: adminStats.occupiedSlots },
  ];

  const bookingData = [
    { name: "Confirmed", bookings: adminStats.confirmedBookings },
    { name: "Cancelled", bookings: adminStats.cancelledBookings },
  ];

  const parkingColors = ["#16a34a", "#f97316"];

  return (
    <div className="dashboard">
      {/* WELCOME SECTION */}
      <div className="welcome-section">
        <div>
          <h2>Welcome back, Admin! 👋</h2>
          <p>Here's what's happening with your SmartPark system.</p>
        </div>

        <span className="system-status">
          <span className="status-dot"></span>
          System Overview
        </span>
      </div>

      {loading ? (
        <p>Loading dashboard statistics...</p>
      ) : error ? (
        <div className="dashboard-error">
          {error}
          <button onClick={fetchDashboardData}>Retry</button>
        </div>
      ) : (
        <>
          {/* OVERVIEW */}
          <section className="dashboard-section">
            <div className="section-heading">
              <h2>Overview</h2>
              <span>Live Statistics</span>
            </div>

            <div className="summary-grid">
              {summaryCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div className="summary-card" key={card.title}>
                    <div className={`summary-icon ${card.color}`}>
                      <Icon size={24} />
                    </div>

                    <div>
                      <p>{card.title}</p>
                      <h3>{card.value}</h3>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* PARKING MANAGEMENT */}
          <section className="dashboard-section">
            <div className="section-heading">
              <h2>Parking Management</h2>
              <span>Infrastructure Statistics</span>
            </div>

            <div className="parking-info-grid">
              <div className="info-card">
                <div className="info-icon blue">
                  <MapPin size={23} />
                </div>
                <p>Parking Locations</p>
                <h3>{statistics.locations}</h3>
              </div>

              <div className="info-card">
                <div className="info-icon purple">
                  <Layers size={23} />
                </div>
                <p>Parking Floors</p>
                <h3>{statistics.floors}</h3>
              </div>

              <div className="info-card">
                <div className="info-icon orange">
                  <Grid2X2 size={23} />
                </div>
                <p>Parking Zones</p>
                <h3>{statistics.zones}</h3>
              </div>

              <div className="info-card">
                <div className="info-icon green">
                  <ParkingSquare size={23} />
                </div>
                <p>Total Parking Slots</p>
                <h3>{statistics.slots}</h3>
              </div>
            </div>
          </section>

          {/* SLOT OVERVIEW */}
          <section className="dashboard-section">
            <div className="section-heading">
              <h2>Slot Overview</h2>
              <span>Parking Availability</span>
            </div>

            <div className="parking-info-grid">
              <div className="info-card">
                <div className="info-icon green">
                  <CheckCircle size={23} />
                </div>
                <p>Available Slots</p>
                <h3>{adminStats.availableSlots}</h3>
              </div>

              <div className="info-card">
                <div className="info-icon orange">
                  <XCircle size={23} />
                </div>
                <p>Occupied Slots</p>
                <h3>{adminStats.occupiedSlots}</h3>
              </div>
            </div>
          </section>

          {/* ANALYTICS */}
          <section className="dashboard-section">
            <div className="section-heading">
              <h2>Analytics</h2>
              <span>Booking and Parking Statistics</span>
            </div>

            <div className="analytics-grid">
              {/* PARKING SLOT CHART */}
              <div className="chart-card">
                <h3>Parking Slot Status</h3>
                <p>Available vs Occupied slots</p>

                <div className="chart-container">
                  {adminStats.availableSlots +
                    adminStats.occupiedSlots ===
                    0 ? (
                    <p>No parking slot data available.</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={parkingData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={100}
                          paddingAngle={4}
                        >
                          {parkingData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={parkingColors[index]}
                            />
                          ))}
                        </Pie>

                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="chart-legend">
                  <span>
                    🟢 Available: {adminStats.availableSlots}
                  </span>
                  <span>
                    🟠 Occupied: {adminStats.occupiedSlots}
                  </span>
                </div>
              </div>

              {/* BOOKING CHART */}
              <div className="chart-card">
                <h3>Booking Statistics</h3>
                <p>Confirmed vs Cancelled bookings</p>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bookingData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />

                      <Bar
                        dataKey="bookings"
                        fill="#3478E5"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* FOOTER */}
      <div className="dashboard-footer">
        SmartPark Management System · Admin Dashboard
      </div>
    </div>
  );
}

export default Dashboard;
