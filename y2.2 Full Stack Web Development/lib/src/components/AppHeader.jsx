import { useNavigate, useLocation, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/AppHeader.css";

const AppHeader = ({ showBack = false, backLabel = "Back to main page", backTo = "/home" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { currentUserId, role, logout } = useAuth();

  const hideDropdown =
    location.pathname === "/" ||
    location.pathname === "/login" ||
    location.pathname === "/register";

  let finalShowBack = showBack;
  let finalBackLabel = backLabel;
  let finalBackTo = backTo;

  if (location.pathname.includes("/registration/")) {
    finalShowBack = true;
    finalBackLabel = "Back to event page";
    finalBackTo = `/event/${params.eventId}`;
  }

  if (location.pathname.includes("/organizer/event/")) {
    finalShowBack = true;
    finalBackLabel = "Back to organizer dashboard";
    finalBackTo = "/organizer";
  }

  if (location.pathname === "/events/create") {
    finalShowBack = true;
    finalBackLabel = "Back to organizer dashboard";
    finalBackTo = "/organizer";
  }

  if (location.pathname === "/events/create/form") {
    finalShowBack = true;
    finalBackLabel = "Back to event creation";
    finalBackTo = "/events/create";
  }

  if (location.pathname.includes("/events/edit/")) {
    finalShowBack = true;
    finalBackLabel = "Back to event page";
    finalBackTo = `/organizer/event/${params.eventId}`;
  }

  if (location.pathname.includes("/form/edit")) {
    finalShowBack = true;
    finalBackLabel = "Back to event page";
    finalBackTo = `/organizer/event/${params.eventId}`;
  }

  if (location.pathname.includes("/notifications/send/")) {
    finalShowBack = true;
    finalBackLabel = "Back to organizer dashboard";
    finalBackTo = `/organizer`;
  }

  if (location.pathname.includes("/notifications/edit/")) {
    finalShowBack = true;
    finalBackLabel = "Back to organizer dashboard";
    finalBackTo = `/organizer`;
  }

  const handleNavigation = (event) => {
    const value = event.target.value;
    if (value === "logout") {
      logout();
      navigate("/");
    } else if (value.startsWith("/")) {
      navigate(value);
    } else if (value) {
      window.location.href = value;
    }
  };

  return (
    <header>
      {finalShowBack ? (
        <button
          className="back-btn"
          type="button"
          onClick={() => navigate(finalBackTo)}
        >
          {finalBackLabel}
        </button>
      ) : (
        <div className="header-spacer" />
      )}

      <h1 className="header-title">EventConnect</h1>

      {hideDropdown ? (
        <div className="header-spacer" />
      ) : (
        <div className="dropdown-wrapper">
          <select className="nav-dropdown" onChange={handleNavigation} defaultValue="">
            <option disabled hidden value="">
              My Account ▾
            </option>
            <option value="/home">Home Page</option>
            <option value="/recommendations">Event Recommendations</option>
            <option value={currentUserId ? `/profile/${currentUserId}` : ""} disabled={!currentUserId}>
              My Profile
            </option>
            <option value="/search-profiles">Search Users</option>
            {role === "admin" ? (
              <option value="/organizer">Organizer Dashboard</option>
            ) : null}
            <option value="logout">Logout</option>
          </select>
        </div>
      )}
    </header>
  );
}

export default AppHeader;
