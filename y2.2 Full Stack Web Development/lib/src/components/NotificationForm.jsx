import React, { useState, useEffect } from "react";
import "../styles/NotificationForm.css";

const API = "http://localhost:5050";

const NOTIFICATION_TYPES = [
    { value: "reminder", label: "REMINDER" },
    { value: "update", label: "UPDATE" },
];

const NotificationForm = ({ eventId, notificationId, onSuccess }) => {
    const [notificationType, setNotificationType] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(notificationId ? true : false);
    const [error, setError] = useState("");
    const [eventName, setEventName] = useState("");
    const isEditMode = !!notificationId;

    useEffect(() => {
        if (isEditMode) {
            const fetchNotification = async () => {
                try {
                    const res = await fetch(`${API}/notifications/${notificationId}`);
                    if (res.ok) {
                        const notification = await res.json();
                        setNotificationType(notification.type?.toLowerCase() || "");
                        setMessage(notification.message || "");
                        const eventRes = await fetch(`${API}/events/${notification.eventId}`);
                        if (eventRes.ok) {
                            const event = await eventRes.json();
                            setEventName(event.title || "");
                        }
                    } else {
                        setError("Failed to load notification.");
                    }
                } catch (err) {
                    setError(err.message || "Failed to load notification.");
                } finally {
                    setLoading(false);
                }
            };
            fetchNotification();
        } else {
            const fetchEvent = async () => {
                try {
                    const res = await fetch(`${API}/events/${eventId}`);
                    if (res.ok) {
                        const event = await res.json();
                        setEventName(event.title || "");
                    }
                } catch (err) {
                    console.error("Failed to fetch event:", err);
                }
            };
            fetchEvent();
        }
    }, [eventId, notificationId, isEditMode]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!notificationType) {
            setError("Please select a notification type.");
            return;
        }

        if (!message.trim()) {
            setError("Message cannot be empty.");
            return;
        }

        setLoading(true);

        try {
            if (isEditMode) {
                const updatedNotification = {
                    type: notificationType.toUpperCase(),
                    message,
                };

                const res = await fetch(`${API}/notifications/${notificationId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(updatedNotification),
                });

                if (!res.ok) throw new Error("Failed to update notification.");
                const updated = await res.json();

                if (onSuccess) {
                    onSuccess(updated);
                }
            } else {
                const registrationsRes = await fetch(`${API}/registrations?eventId=${eventId}`);
                if (!registrationsRes.ok) throw new Error("Failed to fetch registrations.");
                const registrations = await registrationsRes.json();

                const participantIds = [...new Set(registrations.map((registration) => registration.userId))];

                if (participantIds.length === 0) {
                    setError("No registered users to notify.");
                    setLoading(false);
                    return;
                }

                const newNotification = {
                    eventId,
                    senderId: localStorage.getItem("currentUserId"),
                    participantIds,
                    type: notificationType.toUpperCase(),
                    message,
                };

                const res = await fetch(`${API}/notifications`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newNotification),
                });

                if (!res.ok) throw new Error("Failed to send notification.");
                const created = await res.json();

                if (onSuccess) {
                    onSuccess(created);
                }
            }
        } catch (err) {
            setError(err.message || (isEditMode ? "Failed to update notification." : "Failed to send notification."));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="notification-form-container">
            {loading && isEditMode ? (
                <p>Loading notification...</p>
            ) : (
                <>
                    <h2>{isEditMode ? "Edit Notification for " : "Send Notification to participants in "}{eventName}</h2>
                    <form onSubmit={handleSubmit} className="notification-form">
                        {error && <div className="error-message">{error}</div>}

                        <div className="form-group">
                            <label htmlFor="type">Notification Type</label>
                            <select
                                id="type"
                                value={notificationType}
                                onChange={(event) => setNotificationType(event.target.value)}
                                required
                            >
                                <option value="">Select type</option>
                                {NOTIFICATION_TYPES.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="message">Message</label>
                            <textarea
                                id="message"
                                value={message}
                                onChange={(event) => setMessage(event.target.value)}
                                placeholder="Type your message here..."
                                required
                            />
                        </div>

                        <div className="button-bar">
                            <button type="submit" className={isEditMode ? "save-btn" : "send-btn"} disabled={loading}>
                                {loading ? (isEditMode ? "Saving..." : "Sending...") : (isEditMode ? "Save Changes" : "Send Notification")}
                            </button>
                        </div>
                    </form>
                </>
            )}
        </div>
    );
};

export default NotificationForm;
