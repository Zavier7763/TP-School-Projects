import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import AppHeader from "../components/AppHeader";
import RegistrationForm from "../components/RegistrationForm";

import "../styles/RegistrationPage.css";

const API = "http://localhost:5050";

const RegistrationPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { currentUserId, role, token, isInitializing } = useAuth();

  const [event, setEvent] = useState(null);
  const [form, setForm] = useState(null);
  const [registrations, setRegistrations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const eventTitle = useMemo(() => event?.title || "Event", [event]);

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
        const [eventRes, formsRes, regsRes] = await Promise.all([
          fetch(`${API}/events/${eventId}`),
          fetch(`${API}/registrationForms?eventId=${eventId}`),
          fetch(`${API}/registrations`),
        ]);

        if (!eventRes.ok || !formsRes.ok || !regsRes.ok) {
          throw new Error("Failed to load registration data.");
        }

        const foundEvent = await eventRes.json();
        const forms = await formsRes.json();
        const regs = await regsRes.json();

        const foundForm = forms[0] || null;

        if (!isMounted) return;
        setEvent(foundEvent);
        setForm(foundForm);
        setRegistrations(regs);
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
  }, [eventId]);

  async function handleSubmit(answers) {
    try {
      const already = registrations.some(
        (registration) => registration.eventId === eventId && registration.userId === currentUserId
      );
      if (already) {
        alert("You have already registered for this event.");
        return;
      }

      const payload = {
        eventId,
        userId: currentUserId,
        fieldAnswers: answers,
        submittedAt: new Date().toISOString(),
      };

      const res = await fetch(`${API}/registrations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to submit registration.");

      // Track registration for AI recommendations
      if (currentUserId) {
        fetch(`${API}/analytics/registration`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: currentUserId, eventId })
        }).catch(err => console.warn("Failed to track registration:", err));
      }

      alert("Registration submitted!");
      navigate("/home");
    } catch (error) {
      alert(error.message || "Submission failed.");
    }
  }

  if (!currentUserId || !role) {
    return null;
  }

  if (loading) {
    return (
      <>
        <AppHeader />
        <div style={{ padding: 24 }}>Loading registration form…</div>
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

  // Block registration for unpublished events
  if (event?.status === "unpublished") {
    return (
      <>
        <AppHeader />
        <div style={{ padding: 24 }}>
          <p style={{ marginBottom: 12 }}>
            <strong>Error:</strong> This event is not open for registration yet.
          </p>
          <button type="button" onClick={() => navigate(`/event/${eventId}`)}>
            Go back to event
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <AppHeader />

      <div className="page-bg">
        <div className="registration-page-container">
          <h2 className="registration-page-title">Registration form for {eventTitle}</h2>

          {!form ? (
            <div className="registration-page-empty">
              No registration form has been created for this event.
            </div>
          ) : (
            <RegistrationForm
              fields={form.field}
              onSubmit={handleSubmit}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default RegistrationPage;
