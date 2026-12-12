import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/NotificationsPanel.css";

const NotificationsPanel = ({ notifications, events = [] }) => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const isAdmin = role === "admin";

  const sortedNotifications = [...notifications].sort((right, left) =>
    new Date(left.sentAt) - new Date(right.sentAt)
  );

  return (
    <div className="notifications">
      <h3>Notifications</h3>

      {sortedNotifications.map((notification) => {
        const relatedEvent = events.find((event) => event._id === notification.eventId);
        const canEdit = isAdmin && relatedEvent?.status !== "completed";
        return (
          <div className="notification-card" key={notification._id}>
            {new Date(notification.sentAt).toLocaleString()}
            <br />
            <strong>
              {(relatedEvent?.title || "")} {notification.type}:
            </strong>
            <br />
            {notification.message}
            {canEdit && (
              <button
                className="edit-notification-btn"
                onClick={() => navigate(`/notifications/edit/${notification._id}`)}
                title="Edit notification"
              >
                ✎
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default NotificationsPanel;
