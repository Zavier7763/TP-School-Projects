import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FiltersPanel from "./FiltersPanel";
import NotificationsPanel from "./NotificationsPanel";
import "../styles/SidePanel.css";

const SidePanel = ({ notifications, events = [], search, showCreateButton = false, ...rest }) => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const isAdmin = role === "admin";

  const shouldShowCreateButton = isAdmin && showCreateButton;

  return (
    <div className="sidebar">
      {shouldShowCreateButton && (
        <button className="create-btn" type="button" onClick={() => navigate("/events/create")}>
          Create Event
        </button>
      )}

      {search !== undefined && <FiltersPanel search={search} {...rest} />}
      <NotificationsPanel notifications={notifications} events={events} />
    </div>
  );
}

export default SidePanel;

