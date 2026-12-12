import { useNavigate } from "react-router-dom";
import "../styles/EventDetails.css";

const formatDateTime = (isoString) => {
  if (!isoString) return "";
  const dt = new Date(isoString);
  return dt.toLocaleString("en-SG", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDateOnly = (isoString) => {
  if (!isoString) return "";
  const dt = new Date(isoString);
  return dt.toLocaleDateString("en-SG", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatTimeOnly = (isoString) => {
  if (!isoString) return "";
  const dt = new Date(isoString);
  if (isNaN(dt.getTime())) return "Invalid date";
  return dt.toLocaleTimeString("en-SG", { hour: "2-digit", minute: "2-digit" });
};

const EventDetails = ({
  event,
  postedText,
  actionLabel = "Register",
  actionHref,
  isRegistered = false,
  showAdminActions = false,
  onEditEvent,
  onEditForm,
  onCloseRegistration,
  onDeleteEvent,
}) => {
  const navigate = useNavigate();
  if (!event) return null;

  const fullDescription = event.description || event.shortDesc || "";
  const metaLine =
    postedText ||
    `${event.organisedBy} posted on ${formatDateTime(event.eventDate)}`;

  const showMeta = Boolean(postedText) || Boolean(event.eventDate);

  return (
    <div className="eventdetails-page">
      <div className="container">
        <h1>{event.title}</h1>
        {showMeta && <div className="meta">{metaLine}</div>}
        <h2>Event Details</h2>
        <p>
          <strong>Date:</strong> {formatDateOnly(event.eventDate)}
        </p>
        <p>
          <strong>Time:</strong> {formatTimeOnly(event.eventDate)}
        </p>
        <p>
          <strong>Location:</strong> {event.location}
        </p>
        <p>
          <strong>Organized by:</strong> {event.organisedBy}
        </p>
        <h2>Tags</h2>
        <div className="tags-wrap">
          {(event.categoryTags || []).map((tag) => (
            <div key={tag} className="tag">
              {tag}
            </div>
          ))}
        </div>

        <h2>Description</h2>
        <div className="description">{fullDescription}</div>

        <div className="button-bar">
          {showAdminActions ? (
            event.status === "completed" ? null : (
              <>
                <button className="edit-event-btn" type="button" onClick={() => onEditEvent?.(event)}>
                  Edit Event Details
                </button>
                <button className="edit-form-btn" type="button" onClick={() => onEditForm?.(event)}>
                  Edit Form Details
                </button>
                {event.status === "closed" ? (
                  <button className="ended-btn" type="button" disabled>
                    Registration Closed
                  </button>
                ) : event.status === "open" ? (
                  <button className="close-registration-btn" type="button" onClick={() => onCloseRegistration?.(event)}>
                    Close Registration
                  </button>
                ) : null}
                <button className="delete-btn" type="button" onClick={() => onDeleteEvent?.(event)}>
                  Delete Event
                </button>
              </>
            )
          ) : isRegistered ? (
            <button className="registered-btn" type="button" disabled>
              Registered
            </button>
          ) : event.status === "closed" ? (
            <button className="ended-btn" type="button" disabled>
              Registration Closed
            </button>
          ) : actionHref ? (
            <a href={actionHref}>
              <button className="register-btn" type="button">
                {actionLabel}
              </button>
            </a>
          ) : (
            <button className="register-btn" type="button" onClick={() => navigate(`/registration/${event._id}`)}>
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventDetails;
