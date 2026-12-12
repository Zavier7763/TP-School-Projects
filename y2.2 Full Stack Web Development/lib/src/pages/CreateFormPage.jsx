import React, { useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppHeader from "../components/AppHeader";
import FormBuilder from "../components/FormBuilder";

const CreateFormPage = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { currentUserId, role, isInitializing } = useAuth();

    const eventData = location.state?.eventData;
    const isFromCreateEvent = !!eventData;

    useEffect(() => {
        if (isInitializing) return;
        if (!currentUserId || !role) {
            navigate("/login");
            return;
        }
    }, [isInitializing, currentUserId, role, navigate]);

    const handleSuccess = () => {
        alert("Registration form created successfully!");
        if (isFromCreateEvent) {
            navigate("/organizer");
        } else {
            navigate(`/organizer/event/${eventId}`);
        }
    };

    const handleCancel = () => {
        if (isFromCreateEvent) {
            navigate("/events/create");
        } else {
            navigate(`/organizer/event/${eventId}`);
        }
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

    return (
        <>
            <AppHeader />
            <FormBuilder
                mode="create"
                eventId={eventId}
                eventData={eventData}
                currentUserId={currentUserId}
                onSuccess={handleSuccess}
                onCancel={handleCancel}
            />
        </>
    );
};

export default CreateFormPage;
