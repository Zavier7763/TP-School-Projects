import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppHeader from "../components/AppHeader";
import EventForm from "../components/EventForm";

const CreateEventPage = () => {
    const navigate = useNavigate();
    const { currentUserId, role, isInitializing } = useAuth();
    const isAdmin = role === "admin";

    useEffect(() => {
        if (isInitializing) return;
        if (!currentUserId || !role) {
            navigate("/login");
        }
    }, [isInitializing, currentUserId, role, navigate]);

    if (!currentUserId || !role) {
        return null;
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

            <div className="page-bg">
                <EventForm
                    mode="create"
                    currentUserId={currentUserId}
                />
            </div>
        </>
    );
};

export default CreateEventPage;
