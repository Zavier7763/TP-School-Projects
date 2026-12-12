import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppHeader from "../components/AppHeader";
import EventCard from "../components/EventCard";
import "../styles/RecommendationsPage.css";

const API = "http://localhost:5050";

const RecommendationsPage = () => {
    const navigate = useNavigate();
    const { currentUserId, role, isInitializing } = useAuth();

    const [preferences, setPreferences] = useState({
        interests: [],
        dateRange: "month"
    });

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const availableInterests = [
        "Interested",
        "Career",
        "Sports",
        "Music",
        "Information Technology",
        "Business",
        "Engineering",
        "Design",
        "Cybersecurity",
    ];

    useEffect(() => {
        if (isInitializing) return;
        if (!currentUserId || !role) {
            navigate("/login");
        }
    }, [isInitializing, currentUserId, role, navigate]);

    const handleInterestToggle = (interest) => {
        setPreferences(prev => ({
            ...prev,
            interests: prev.interests.includes(interest)
                ? prev.interests.filter(i => i !== interest)
                : [...prev.interests, interest]
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setPreferences(prev => ({ ...prev, [name]: value }));
    };

    const getRecommendations = async () => {
        setLoading(true);
        setError("");
        setResult(null);

        try {
            const response = await fetch(`${API}/api/recommend`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...preferences,
                    userId: currentUserId
                })
            });

            if (!response.ok) throw new Error("Failed to get recommendations");

            const data = await response.json();
            setResult(data);
        } catch (err) {
            setError("Failed to get recommendations. Make sure the server is running.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (!currentUserId || !role) return null;

    return (
        <>
            <AppHeader showBack backLabel="Back to Home" backTo="/home" />
            <div className="recommendations-page">
                <div className="recommendations-container">
                    <h2>Event Recommendations</h2>
                    <p className="subtitle">Get personalized event suggestions based on your preferences</p>

                    <div className="preference-form">
                        {/* Interests Selection */}
                        <div className="form-group">
                            <label>Interests:</label>
                            <div className="interest-tags">
                                {availableInterests.map(interest => (
                                    <button
                                        key={interest}
                                        type="button"
                                        className={`interest-tag ${preferences.interests.includes(interest) ? "selected" : ""}`}
                                        onClick={() => handleInterestToggle(interest)}
                                    >
                                        {interest}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Date Range */}
                        <div className="form-group">
                            <label htmlFor="dateRange">Time Frame:</label>
                            <select
                                id="dateRange"
                                name="dateRange"
                                value={preferences.dateRange}
                                onChange={handleInputChange}
                            >
                                <option value="week">This Week</option>
                                <option value="month">This Month</option>
                                <option value="3months">Next 3 Months</option>
                            </select>
                        </div>

                        <button
                            onClick={getRecommendations}
                            disabled={loading || preferences.interests.length === 0}
                            className="recommend-btn"
                        >
                            {loading ? "Getting Recommendations..." : "Get Recommendations"}
                        </button>
                    </div>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {result && (
                        <div className="recommendation-result">
                            <h3>Your Recommendations:</h3>

                            {result.message && (
                                <p className="ai-message">{result.message}</p>
                            )}

                            {result.recommendations.length === 0 ? (
                                <p className="no-results">No events match your preferences. Try adjusting your filters!</p>
                            ) : (
                                <div className="recommendation-cards">
                                    {result.recommendations.map((event) => (
                                        <div key={event._id} className="recommendation-card">
                                            <EventCard event={event} organizerName={event.organisedBy} />
                                            <p className="recommendation-reason">{event.reason}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default RecommendationsPage;
