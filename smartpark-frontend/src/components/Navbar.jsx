
import { Search, Bell, ChevronDown } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageTitles = {
  "/": "Dashboard",
  "/locations": "Parking Locations",
  "/floors": "Parking Floors",
  "/zones": "Parking Zones",
  "/slots": "Parking Slots",
};

function Navbar() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || "SmartPark";

  return (
    <header className="navbar">
      <div className="navbar-heading">
        <p>Workspace / {title}</p>
        <h1>{title}</h1>
      </div>

      <div className="navbar-actions">
        <button className="icon-button" aria-label="Search">
          <Search size={20} />
        </button>

        <button className="icon-button notification-btn" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="profile-section">
          <div className="profile-avatar">KA</div>
          <div className="profile-details">
            <strong>Admin</strong>
            <span>Administrator</span>
          </div>
          <ChevronDown size={17} />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
