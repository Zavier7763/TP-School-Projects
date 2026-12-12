import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppHeader from "../components/AppHeader";
import SidePanel from "../components/SidePanel";
import EventCard from "../components/EventCard";
import "../styles/HomePage.css";

const API = "http://localhost:5050";

const OrganizerDashboardPage = () => {
    const navigate = useNavigate();
    const { currentUserId, role, isInitializing } = useAuth();
    const [events, setEvents] = useState([]);
    const [users, setUsers] = useState([]);
    const [notifications, setNotifications] = useState([]);

    const [bookmarked, setBookmarked] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const userById = useMemo(() => {
        const map = new Map();
        users.forEach((user) => map.set(user._id, user));
        return map;
    }, [users]);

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
                const [eventsRes, usersRes, notiRes] = await Promise.all([
                    fetch(`${API}/events`),
                    fetch(`${API}/users`),
                    fetch(`${API}/notifications`),
                ]);

                if (!eventsRes.ok || !usersRes.ok || !notiRes.ok) {
                    throw new Error("Failed to load dashboard data.");
                }

                const [eventsData, usersData, notiData] = await Promise.all([
                    eventsRes.json(),
                    usersRes.json(),
                    notiRes.json(),
                ]);

                if (!isMounted) return;

                setEvents(eventsData);
                setUsers(usersData);
                setNotifications(notiData);

                const me = usersData.find((user) => user._id === currentUserId);
                setBookmarked(me?.interestedEvents || []);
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
    }, []);

    const toggleBookmark = (eventId) => {
        setBookmarked((prev) =>
            prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
        );
    }

    const publishEvent = async (event) => {
        try {
            const res = await fetch(`${API}/events/${event._id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "open" }),
            });

            if (!res.ok) throw new Error("Failed to publish event.");

            const updated = await res.json();
            setEvents((prev) =>
                prev.map((event) => (event._id === updated._id ? updated : event))
            );
        } catch (error) {
            alert(error.message || "Publish failed.");
        }
    }

    const endEvent = async (event) => {
        try {
            const res = await fetch(`${API}/events/${event._id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "completed" }),
            });

            if (!res.ok) throw new Error("Failed to end event.");

            const updated = await res.json();
            setEvents((prev) =>
                prev.map((event) => (event._id === updated._id ? updated : event))
            );
        } catch (error) {
            alert(error.message || "End event failed.");
        }
    }

    const ongoingEvents = events.filter(
        (event) => event.createdBy === currentUserId && event.status !== "completed"
    );
    const pastEvents = events.filter(
        (event) => event.createdBy === currentUserId && event.status === "completed"
    );

    const organizerEventIds = useMemo(
        () => events.filter((event) => event.createdBy === currentUserId).map((event) => event._id),
        [events, currentUserId]
    );
    const organizerNotifications = useMemo(
        () => notifications.filter((notification) => organizerEventIds.includes(notification.eventId)),
        [notifications, organizerEventIds]
    );

    if (!currentUserId || !role) {
        return null;
    }

    if (loading) {
        return (
            <>
                <AppHeader />
                <div style={{ padding: 24 }}>Loading dashboard…</div>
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

            <div className="container">
                <SidePanel
                    isAdmin={isAdmin}
                    notifications={organizerNotifications}
                    events={events}
                    showCreateButton={true}
                />

                <div className="main">
                    <h2>Ongoing Events</h2>
                    <hr />

                    <div className="event-grid">
                        {ongoingEvents.map((event) => {
                            const organizer = userById.get(event.createdBy);
                            return (
                                <EventCard
                                    key={event._id}
                                    event={event}
                                    organizer={organizer?.username || "Organizer"}
                                    bookmarked={bookmarked.includes(event._id)}
                                    toggleBookmark={toggleBookmark}
                                    isAdmin={true}
                                    onPublishEvent={publishEvent}
                                    onEndEvent={endEvent}
                                />
                            );
                        })}
                    </div>

                    <br />

                    <h2>Past Events</h2>
                    <hr />

                    <div className="event-grid">
                        {pastEvents.map((event) => {
                            const organizer = userById.get(event.createdBy);
                            return (
                                <EventCard
                                    key={event._id}
                                    event={event}
                                    organizer={organizer?.username || "Organizer"}
                                    bookmarked={bookmarked.includes(event._id)}
                                    toggleBookmark={toggleBookmark}
                                    isAdmin={true}
                                    onPublishEvent={publishEvent}
                                    showCompleted={true}
                                />
                            );
                        })}
                    </div>
                </div>
            </div>
        </>
    );
};

export default OrganizerDashboardPage;
