import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import AppHeader from "../components/AppHeader";
import EventDetails from "../components/EventDetails";

const API = "http://localhost:5050";

const ViewEventPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { currentUserId, role, isInitializing } = useAuth();

  const [event, setEvent] = useState(null);
  const [organizerName, setOrganizerName] = useState("Organizer");
  const [isRegistered, setIsRegistered] = useState(false);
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
        const [eventRes, usersRes, regsRes] = await Promise.all([
          fetch(`${API}/events/${eventId}`),
          fetch(`${API}/users`),
          fetch(`${API}/registrations`),
        ]);

        if (!eventRes.ok || !usersRes.ok || !regsRes.ok) {
          throw new Error("Failed to load event data.");
        }

        const found = await eventRes.json();
        const users = await usersRes.json();
        const registrations = await regsRes.json();

        const organizer = users.find((user) => user._id === found.createdBy);
        const registered = registrations.some(
          (registration) => registration.eventId === eventId && registration.userId === currentUserId
        );

        if (!isMounted) return;
        setEvent(found);
        setOrganizerName(found.organisedBy || organizer?.username || "Organizer");
        setIsRegistered(registered);

        // Track event view
        if (currentUserId && eventId) {
          fetch(`${API}/analytics/view`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: currentUserId, eventId })
          }).catch(err => console.warn("Failed to track view:", err));
        }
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

  if (!currentUserId || !role) {
    return null;
  }

  if (loading) {
    return (
      <>
        <AppHeader showBack backLabel="Back to main page" backTo="/home" />
        <div style={{ padding: 24 }}>Loading event…</div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <AppHeader showBack backLabel="Back to main page" backTo="/home" />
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

  // Block viewing unpublished events unless you're the organizer
  if (event?.status === "unpublished" && event?.createdBy !== currentUserId) {
    return (
      <>
        <AppHeader showBack backLabel="Back to main page" backTo="/home" />
        <div style={{ padding: 24 }}>
          <p style={{ marginBottom: 12 }}>
            <strong>Error:</strong> This event is not available yet.
          </p>
          <button type="button" onClick={() => navigate("/home")}>
            Go back
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <AppHeader showBack backLabel="Back to main page" backTo="/home" />

      <EventDetails
        event={event}
        organizerName={organizerName}
        actionLabel="Register"
        isRegistered={isRegistered}
        onAction={() => navigate(`/registration/${event._id}`)}
      />
    </>
  );
};

export default ViewEventPage;
