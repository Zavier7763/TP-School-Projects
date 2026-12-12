import { useNavigate } from "react-router-dom";
import "../styles/EventCard.css";

const EventCard = ({
    event,
    bookmarked,
    toggleBookmark,
    isRegistered = false,
    showCompleted = false,
    isAdmin = false,
    onPublishEvent,
    onEndEvent,
}) => {
    const navigate = useNavigate();

    if (event.status === "completed" && !showCompleted) {
        return null;
    }

    const goView = () => {
        if (isAdmin) {
            navigate(`/organizer/event/${event._id}`);
        } else {
            navigate(`/event/${event._id}`);
        }
    };

    const isUnpublished = event.status === "unpublished";

    return (
        <div className="event-card">
            <button
                className={`star-btn ${bookmarked ? "filled" : ""}`}
                onClick={() => toggleBookmark?.(event._id)}
                type="button"
            >
                {bookmarked ? "★" : "☆"}
            </button>

            <div className="title">{event.title}</div>

            <div className="tag-list">
                {(event.categoryTags || []).map((cat) => (
                    <div key={cat} className="tag">
                        {cat}
                    </div>
                ))}
            </div>

            <div className="meta">
                Date:{" "}
                {event.eventDate ? new Date(event.eventDate).toLocaleString("en-SG") : "No date"}
            </div>
            <div className="meta">Location: {event.location}</div>
            <div className="meta">Organized by: {event.organisedBy}</div>

            <br />

            <div className="short-description">{event.shortDesc}</div>

            <div className="footer">
                <button className="view-btn" type="button" onClick={goView}>
                    View
                </button>

                {isAdmin ? (
                    <>
                        {isUnpublished ? (
                            <button
                                className="publish-btn"
                                type="button"
                                onClick={() => onPublishEvent?.(event)}
                            >
                                Publish Event
                            </button>
                        ) : event.status === "completed" ? (
                            <button className="completed-btn" type="button" disabled>
                                Completed
                            </button>
                        ) : event.status === "closed" ? (
                            <>
                                <button
                                    className="notify-btn"
                                    type="button"
                                    onClick={() => navigate(`/notifications/send/${event._id}`)}
                                >
                                    Send Notification
                                </button>
                                <button
                                    className="end-event-btn"
                                    type="button"
                                    onClick={() => {
                                        const ok = window.confirm("Mark this event as completed? This action cannot be undone.");
                                        if (ok) onEndEvent?.(event);
                                    }}
                                >
                                    End Event
                                </button>
                            </>
                        ) : (
                            <button
                                className="notify-btn"
                                type="button"
                                onClick={() => navigate(`/notifications/send/${event._id}`)}
                            >
                                Send Notification
                            </button>
                        )}
                    </>
                ) : (
                    <>
                        {event.status === "closed" ? (
                            <button className="ended-btn" type="button" disabled>
                                Closed
                            </button>
                        ) : event.status === "completed" ? (
                            <button className="completed-btn" type="button" disabled>
                                Completed
                            </button>
                        ) : isRegistered ? (
                            <button className="registered-btn" type="button" disabled>
                                Registered
                            </button>
                        ) : (
                            <button
                                className="register-btn"
                                type="button"
                                onClick={() => navigate(`/registration/${event._id}`)}
                            >
                                Register
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default EventCard;
