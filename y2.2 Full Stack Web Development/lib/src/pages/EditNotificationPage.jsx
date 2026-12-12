import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppHeader from "../components/AppHeader";
import NotificationForm from "../components/NotificationForm";
import "../styles/NotificationForm.css";

const EditNotificationPage = () => {
    const { notificationId } = useParams();
    const navigate = useNavigate();
    const { currentUserId, role, isInitializing } = useAuth();
    const isAdmin = role === "admin";

    useEffect(() => {
        if (isInitializing) return;
        if (!currentUserId || !role) {
            navigate("/login");
            return;
        }
    }, [isInitializing, currentUserId, role, navigate]);

    const handleSuccess = () => {
        alert("Notification updated successfully!");
        navigate(`/organizer`);
    };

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
            <div className="notification-page">
                <NotificationForm
                    notificationId={notificationId}
                    onSuccess={handleSuccess}
                />
            </div>
        </>
    );
};

export default EditNotificationPage;
