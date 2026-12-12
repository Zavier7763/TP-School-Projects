import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppHeader from "../components/AppHeader";
import FormBuilder from "../components/FormBuilder";

const API = "http://localhost:5050";

const EditFormPage = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const { currentUserId, role, isInitializing } = useAuth();
    const [formData, setFormData] = useState(null);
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
        if (!eventId) return;

        const loadForm = async () => {
            try {
                const res = await fetch(`${API}/registrationForms`);
                if (!res.ok) throw new Error("Failed to fetch forms.");

                const forms = await res.json();
                const form = forms.find((form) => form.eventId === eventId);

                if (!form) {
                    setError("Registration form not found for this event.");
                    setLoading(false);
                    return;
                }

                setFormData(form);
                setLoading(false);
            } catch (error) {
                setError(error.message || "Failed to load form.");
                setLoading(false);
            }
        };

        loadForm();
    }, [eventId]);

    const handleSuccess = () => {
        alert("Registration form updated successfully!");
        navigate(`/organizer/event/${eventId}`);
    };

    const handleCancel = () => {
        navigate(`/organizer/event/${eventId}`);
    };

    if (!currentUserId || !role) {
        return null;
    }

    if (role !== "admin") {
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

    if (loading) {
        return (
            <>
                <AppHeader />
                <div style={{ padding: 24, textAlign: "center" }}>
                    <p>Loading form...</p>
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <AppHeader />
                <div style={{ padding: 24 }}>
                    <p style={{ color: "red" }}>{error}</p>
                </div>
            </>
        );
    }

    return (
        <>
            <AppHeader />
            <FormBuilder
                mode="edit"
                eventId={eventId}
                formData={formData}
                currentUserId={currentUserId}
                onSuccess={handleSuccess}
                onCancel={handleCancel}
            />
        </>
    );
};

export default EditFormPage;
