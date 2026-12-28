
import {
  LayoutDashboard,
  MapPin,
  Layers,
  Grid2X2,
  CarFront,
  ParkingSquare,
  Settings,
  HelpCircle,
  ChevronLeft,
  Users,
  CalendarCheck,
  CreditCard,
  BarChart3,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Locations", path: "/locations", icon: MapPin },
  { name: "Floors", path: "/floors", icon: Layers },
  { name: "Zones", path: "/zones", icon: Grid2X2 },
  { name: "Parking Slots", path: "/slots", icon: CarFront },
  { name: "Users", path: "/users", icon: Users },
  { name: "Vehicles", path: "/vehicles", icon: CarFront },
  { name: "Bookings", path: "/bookings", icon: CalendarCheck },
  { name: "Payments", path: "/payments", icon: CreditCard },
  { name: "Reports", path: "/reports", icon: BarChart3 },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ParkingSquare size={25} />
        </div>
        <div className="brand-text">
          <h2>SmartPark</h2>
          <span>Management System</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">MAIN MENU</p>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <p className="sidebar-label">SUPPORT</p>

        <a href="#settings" className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </a>

        <a href="#help" className="nav-item">
          <HelpCircle size={19} />
          <span>Help Center</span>
        </a>

        <div className="sidebar-footer">
          <div className="footer-avatar">SP</div>
          <div>
            <strong>SmartPark Admin</strong>
            <span>Administrator</span>
          </div>
          <ChevronLeft size={17} />
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
