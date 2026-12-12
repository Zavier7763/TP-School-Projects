import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/EventForm.css";

const API = "http://localhost:5050";

const CATEGORY_OPTIONS = [
    "Information Technology",
    "Business",
    "Engineering",
    "Design",
    "Cybersecurity",
    "Music",
    "Sports",
    "Career",
];

const EventForm = ({ mode = "create", currentUserId, eventData, onSuccess, onCancel }) => {
    const navigate = useNavigate();

    const [eventName, setEventName] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [location, setLocation] = useState("");
    const [organizedBy, setOrganizedBy] = useState("");
    const [shortDesc, setShortDesc] = useState("");
    const [description, setDescription] = useState("");
    const [selectedTags, setSelectedTags] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (mode === "edit" && eventData) {
            setEventName(eventData.title || "");
            setShortDesc(eventData.shortDesc || "");
            setLocation(eventData.location || "");
            setOrganizedBy(eventData.organisedBy || "");
            setDescription(eventData.description || "");
            setSelectedTags(eventData.categoryTags || []);

            if (eventData.eventDate) {
                const dateObj = new Date(eventData.eventDate);
                const dateStr = dateObj.toISOString().split("T")[0];
                const timeStr = dateObj.toTimeString().slice(0, 5);
                setDate(dateStr);
                setTime(timeStr);
            }
        }
    }, [mode, eventData]);

    const handleAddTag = () => {
        if (selectedCategory && !selectedTags.includes(selectedCategory)) {
            setSelectedTags([...selectedTags, selectedCategory]);
            setSelectedCategory("");
        }
    };

    const handleRemoveTag = (tag) => {
        setSelectedTags(selectedTags.filter((otherTag) => otherTag !== tag));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isLoading) return;
        if (!currentUserId) {
            alert("You must be logged in to create an event.");
            return;
        }

        if (!date || !time) {
            alert("Please fill in both date and time.");
            return;
        }

        setIsLoading(true);

        const isoDateTime = `${date}T${time}:00`;

        try {
            if (mode === "edit") {
                const updatedEvent = {
                    title: eventName,
                    categoryTags: selectedTags,
                    location,
                    eventDate: isoDateTime,
                    organisedBy: organizedBy || "Organizer",
                    shortDesc: shortDesc || description.substring(0, 100),
                    description,
                };

                const res = await fetch(`${API}/events/${eventData._id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(updatedEvent),
                });

                if (!res.ok) throw new Error("Failed to update event.");

                const updated = await res.json();

                if (onSuccess) {
                    onSuccess(updated);
                } else {
                    navigate("/organizer");
                }
            } else {
                const eventData = {
                    title: eventName,
                    categoryTags: selectedTags,
                    location,
                    eventDate: isoDateTime,
                    createdBy: currentUserId,
                    organisedBy: organizedBy || "Organizer",
                    shortDesc: shortDesc || description.substring(0, 100),
                    description,
                    status: "open",
                };

                navigate("/events/create/form", { state: { eventData, currentUserId } });
            }
        } catch (err) {
            alert(err.message || `Failed to ${mode} event.`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancelClick = () => {
        if (onCancel) {
            onCancel();
        } else {
            navigate("/organizer");
        }
    };

    return (
        <div className="event-form-container">
            <h1>{mode === "create" ? "Create New Event" : "Edit Event"}</h1>

            <form onSubmit={handleSubmit}>
                <label htmlFor="event-name">Event Name</label>
                <input
                    type="text"
                    id="event-name"
                    placeholder="e.g., Cybersecurity Intro (max 20 characters)"
                    value={eventName}
                    onChange={(event) => setEventName(event.target.value)}
                    maxLength="20"
                    required
                />

                <label htmlFor="short-desc">Short Description</label>
                <input
                    type="text"
                    id="short-desc"
                    placeholder="Brief description of event (max 100 characters)"
                    value={shortDesc}
                    onChange={(event) => setShortDesc(event.target.value)}
                    maxLength="100"
                />

                <label htmlFor="date">Event Date</label>
                <input
                    type="date"
                    id="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    required
                />

                <label htmlFor="time">Start Time</label>
                <input
                    type="time"
                    id="time"
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                    required
                />

                <label htmlFor="location">Location</label>
                <input
                    type="text"
                    id="location"
                    placeholder="e.g., LT1 or Zoom link (max 30 characters)"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    maxLength="30"
                    required
                />

                <label htmlFor="organizer">Organized by</label>
                <input
                    type="text"
                    id="organizer"
                    placeholder="e.g., CDFSIG (max 25 characters)"
                    value={organizedBy}
                    onChange={(event) => setOrganizedBy(event.target.value)}
                    maxLength="25"
                    required
                />

                <label htmlFor="tags">Select tags</label>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <select
                        id="tags"
                        value={selectedCategory}
                        onChange={(event) => setSelectedCategory(event.target.value)}
                    >
                        <option value="">-- Select a category --</option>
                        {CATEGORY_OPTIONS.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                    <button
                        type="button"
                        className="add-tag-btn"
                        onClick={handleAddTag}
                        disabled={!selectedCategory}
                    >
                        Add Tag
                    </button>
                </div>

                <label>Category tags:</label>
                <div className="tag-list">
                    {selectedTags.map((tag) => (
                        <div className="tag" key={tag}>
                            <span className="tag-remove" onClick={() => handleRemoveTag(tag)}>
                                ✖
                            </span>
                            <span>{tag}</span>
                        </div>
                    ))}
                </div>

                <label htmlFor="description">Event Description</label>
                <textarea
                    id="description"
                    placeholder="Describe the event purpose, schedule, and who should attend..."
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    required
                />

                <div className="button-bar">
                    <button type="submit" className="create-btn" disabled={isLoading}>
                        {isLoading ? (mode === "create" ? "Creating..." : "Saving...") : (mode === "create" ? "Create Form" : "Save Changes")}
                    </button>
                    <button
                        type="button"
                        className="cancel-btn"
                        onClick={handleCancelClick}
                        disabled={isLoading}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EventForm;