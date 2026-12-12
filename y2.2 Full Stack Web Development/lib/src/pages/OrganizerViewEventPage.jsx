import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import AppHeader from "../components/AppHeader";
import EventDetails from "../components/EventDetails";

const API = "http://localhost:5050";

const OrganizerViewEventPage = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const { currentUserId, role, isInitializing } = useAuth();

    const [event, setEvent] = useState(null);
    const [organizerName, setOrganizerName] = useState("Organizer");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const isAdmin = role === "admin";

    useEffect(() => {
        if (isInitializing) return;
        if (!currentUserId || !role) {
            navigate("/login");
            return;
        }
    }, [isInitializing, currentUserId, role, navigate]);

    useEffect(() => {
        let isMounted = true;

        async function load() {
            setLoading(true);
            setError("");

            try {
                const [eventRes, usersRes] = await Promise.all([
                    fetch(`${API}/events/${eventId}`),
                    fetch(`${API}/users`),
                ]);

                if (!eventRes.ok || !usersRes.ok) {
                    throw new Error("Failed to load event data.");
                }

                const found = await eventRes.json();
                const users = await usersRes.json();

                if (found.createdBy !== currentUserId) {
                    throw new Error("Access denied: You are not the organizer of this event.");
                }

                const organizer = users.find((user) => user._id === found.createdBy);

                if (!isMounted) return;
                setEvent(found);
                setOrganizerName(found.organisedBy || organizer?.username || "Organizer");
            } catch (error) {
                if (!isMounted) return;
                setError(error.message || "Something went wrong.");
            } finally {
                if (!isMounted) return;
                setLoading(false);
            }
        }

        load();
        return () => {
            isMounted = false;
        };
    }, [eventId, currentUserId]);

    const closeRegistration = async () => {
        if (!event) return;
        const ok = window.confirm("Close registration for this event? Students will no longer be able to register.");
        if (!ok) return;
        try {
            const res = await fetch(`${API}/events/${event._id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "closed" }),
            });
            if (!res.ok) throw new Error("Failed to close registration.");
            const updated = await res.json();
            alert("Registration closed successfully!");
            setEvent(updated);
        } catch (error) {
            alert(error.message || "Close registration failed.");
        }
    };

    const deleteEvent = async () => {
        if (!event) return;
        const ok = window.confirm("Delete this event? This cannot be undone.");
        if (!ok) return;
        try {
            const res = await fetch(`${API}/events/${event._id}`, {
                method: "DELETE",
            });
            if (!res.ok) throw new Error("Failed to delete event.");
            alert("Event deleted successfully!");
            navigate("/organizer");
        } catch (error) {
            alert(error.message || "Update failed.");
        }
    };

    if (!currentUserId || !role) {
        return null;
    }

    if (loading) {
        return (
            <>
                <AppHeader />
                <div style={{ padding: 24 }}>Loading event…</div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <AppHeader />
                <div style={{ padding: 24 }}>
                    <p style={{ marginBottom: 12 }}>
                        <strong>Error:</strong> {error}
                    </p>
                    <button type="button" onClick={() => navigate("/organizer")}>
                        Go back
                    </button>
                </div>
            </>
        );
    }

    if (!isAdmin) {
        return (
            <>
                <AppHeader />
                <div style={{ padding: 24 }}>
                    <p>
                        <strong>Access denied.</strong> This page is only available to admin users.
                    </p>
                </div>
            </>
        );
    }

    return (
        <>
            <AppHeader />

            <EventDetails
                event={event}
                organizerName={organizerName}
                showAdminActions={true}
                onEditEvent={() => navigate(`/events/edit/${event._id}`)}
                onEditForm={() => navigate(`/events/${event._id}/form/edit`)}
                onCloseRegistration={closeRegistration}
                onDeleteEvent={deleteEvent}
            />
        </>
    );
};

export default OrganizerViewEventPage;
