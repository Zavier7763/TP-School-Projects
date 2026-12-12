import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import AppHeader from "../components/AppHeader";
import EventCard from "../components/EventCard";

import "../styles/ProfilePage.css";

const API = "http://localhost:5050";
const isEnded = (event) => {
    const dt = new Date(event?.eventDate);
    const endedByTime = !isNaN(dt.getTime()) && dt.getTime() < Date.now();
    const endedByStatus = event?.status && event.status !== "open";
    return endedByTime || endedByStatus;
};

const ProfilePage = () => {
    const navigate = useNavigate();
    const { userId } = useParams();
    const { currentUserId, role, token, isInitializing } = useAuth();

    const [me, setMe] = useState(null);
    const [users, setUsers] = useState([]);
    const [events, setEvents] = useState([]);
    const [registrations, setRegistrations] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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
                const [usersRes, eventsRes, regsRes] = await Promise.all([
                    fetch(`${API}/users`),
                    fetch(`${API}/events`),
                    fetch(`${API}/registrations`),
                ]);

                if (!usersRes.ok || !eventsRes.ok || !regsRes.ok) {
                    throw new Error("Failed to load profile data.");
                }

                const usersJson = await usersRes.json();
                const eventsJson = await eventsRes.json();
                const regsJson = await regsRes.json();

                const current = usersJson.find((user) => user._id === userId);
                if (!current) throw new Error(`User not found: ${userId}`);

                if (!isMounted) return;
                setUsers(usersJson);
                setEvents(eventsJson);
                setRegistrations(regsJson);
                setMe(current);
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
    }, [userId]);

    const organizerNameById = useMemo(() => {
        const map = new Map();
        users.forEach((user) => map.set(user._id, user.username));
        return map;
    }, [users]);

    const registeredEvents = useMemo(() => {
        if (!me) return [];
        const registeredIds = new Set(
            registrations
                .filter((registration) => registration.userId === me._id)
                .map((registration) => registration.eventId)
        );
        return events.filter((event) => registeredIds.has(event._id));
    }, [events, registrations, me]);


    const completedEvents = useMemo(
        () => registeredEvents.filter((event) => event.status === "completed"),
        [registeredEvents]
    );

    const patchMe = async (partial) => {
        try {
            const res = await fetch(`${API}/users/${me._id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { Authorization: `Bearer ${token}` })
                },
                body: JSON.stringify(partial),
            });
            if (!res.ok) {
                const errorText = await res.text();
                console.error(`PATCH failed with status ${res.status}:`, errorText);
                throw new Error(`Failed to update user. Status: ${res.status}`);
            }
            return res.json();
        } catch (error) {
            console.error("Patch error:", error);
            throw error;
        }
    };

    const handleTogglePrivacy = async () => {
        if (!me) return;
        const next = me.profileVisibility === "public" ? "private" : "public";
        try {
            const updated = await patchMe({ profileVisibility: next });
            setMe(updated);
        } catch (error) {
            console.error("Privacy toggle error:", error);
            alert(error.message || "Failed to update privacy.");
        }
    };

    const handleToggleBookmark = async (eventId) => {
        if (!me) return;

        const set = new Set(me.interestedEvents || []);
        if (set.has(eventId)) set.delete(eventId);
        else set.add(eventId);

        try {
            const updated = await patchMe({ interestedEvents: Array.from(set) });
            setMe(updated);
        } catch (error) {
            alert(error.message || "Failed to update bookmark.");
        }
    };


    if (!currentUserId || !role) {
        return null;
    }

    if (loading) {
        return (
            <>
                <AppHeader />
                <div style={{ padding: 24 }}>Loading profile…</div>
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
                    <button type="button" onClick={() => navigate("/home")}>
                        Go back
                    </button>
                </div>
            </>
        );
    }

    const isPublic = me.profileVisibility === "public";
    const bookmarked = new Set(me.interestedEvents || []);

    return (
        <>
            <AppHeader />

            <div className="page-bg">
                <div className="profile-page-container">
                    <div className="profile-page-username">{me.username}</div>

                    {currentUserId === userId && (
                        <div className="profile-page-privacy-wrap">
                            <label className="profile-page-switch">
                                <input type="checkbox" checked={isPublic} onChange={handleTogglePrivacy} />
                                <span className="profile-page-slider" />
                            </label>
                            <span className="profile-page-privacy-label">
                                {isPublic ? "Public Profile" : "Private Profile"}
                            </span>
                        </div>
                    )}

                    <div className="profile-page-section">
                        <h2 className="profile-page-h2">Registered Events</h2>
                        <div className="profile-page-divider" />

                        {registeredEvents.length === 0 ? (
                            <div className="profile-page-empty">No registered events.</div>
                        ) : (
                            <div className="profile-page-grid">
                                {registeredEvents.map((event) => (
                                    <EventCard
                                        key={event._id}
                                        event={event}
                                        organizer={organizerNameById.get(event.createdBy) || "Organizer"}
                                        {...(currentUserId === userId && {
                                            bookmarked: bookmarked.has(event._id),
                                            toggleBookmark: handleToggleBookmark,
                                        })}
                                        isRegistered={true}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="profile-page-section">
                        <h2 className="profile-page-h2 profile-page-top-gap">Completed Events</h2>
                        <div className="profile-page-divider" />

                        {completedEvents.length === 0 ? (
                            <div className="profile-page-empty">No completed events.</div>
                        ) : (
                            <div className="profile-page-grid">
                                {completedEvents.map((event) => (
                                    <EventCard
                                        key={event._id}
                                        event={event}
                                        organizer={organizerNameById.get(event.createdBy) || "Organizer"}
                                        {...(currentUserId === userId && {
                                            bookmarked: bookmarked.has(event._id),
                                            toggleBookmark: handleToggleBookmark,
                                        })}
                                        isRegistered={true}
                                        showCompleted={true}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProfilePage;
