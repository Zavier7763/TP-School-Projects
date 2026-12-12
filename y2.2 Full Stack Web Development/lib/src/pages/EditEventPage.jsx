import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppHeader from "../components/AppHeader";
import EventForm from "../components/EventForm";

const API = "http://localhost:5050";

const EditEventPage = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const { currentUserId, role, isInitializing } = useAuth();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (isInitializing) return;
        if (!currentUserId || !role) {
            navigate("/login");
            return;
        }

        async function loadEvent() {
            try {
                const res = await fetch(`${API}/events/${eventId}`);
                if (!res.ok) throw new Error("Event not found");

                const eventData = await res.json();

                if (eventData.createdBy !== currentUserId) {
                    setError("You don't have permission to edit this event.");
                    return;
                }

                setEvent(eventData);
            } catch (err) {
                setError(err.message || "Failed to load event");
            } finally {
                setLoading(false);
            }
        }

        if (role !== "admin") {
            setError("Access denied. Admin only.");
            setLoading(false);
            return;
        }

        loadEvent();
    }, [eventId, isInitializing, currentUserId, role]);

    const handleSuccess = () => {
        alert("Event updated successfully!");
        navigate(`/organizer/event/${eventId}`);
    };

    const handleCancel = () => {
        navigate(`/organizer/event/${eventId}`);
    };

    if (!currentUserId || !role) {
        return null;
    }

    if (loading) {
        return (
            <>
                <AppHeader />
                <div style={{ padding: "40px", textAlign: "center" }}>
                    Loading event...
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <AppHeader />
                <div style={{ padding: "40px", textAlign: "center" }}>
                    <p style={{ color: "#e53935" }}>{error}</p>
                    <button onClick={() => navigate("/organizer")}>
                        Back to Dashboard
                    </button>
                </div>
            </>
        );
    }

    return (
        <>
            <AppHeader />
            <EventForm
                mode="edit"
                currentUserId={currentUserId}
                eventData={event}
                onSuccess={handleSuccess}
                onCancel={handleCancel}
            />
        </>
    );
};

export default EditEventPage;
