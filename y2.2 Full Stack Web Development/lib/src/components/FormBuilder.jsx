import React, { useState, useEffect } from "react";
import "../styles/FormBuilder.css";

const API = "http://localhost:5050";

const AVAILABLE_FIELDS = [
    { id: "fullName", label: "Full Name", type: "text", required: true },
    { id: "email", label: "Email", type: "email", required: true },
    { id: "studentId", label: "Student ID", type: "text", required: false },
    { id: "contactNumber", label: "Contact Number", type: "text", required: false },
    { id: "experienceLevel", label: "Experience Level", type: "select", options: ["Beginner", "Intermediate", "Advanced"], required: false },
    { id: "courseProgramme", label: "Course/Programme", type: "text", required: false },
    { id: "yearOfStudy", label: "Year of Study", type: "select", options: ["Year 1", "Year 2", "Year 3"], required: false },
    { id: "tshirtSize", label: "T-Shirt Size", type: "select", options: ["S", "M", "L", "XL"], required: false },
    { id: "diet", label: "Dietary Preference", type: "text", required: false },
    { id: "questionsRemarks", label: "Questions/Remarks", type: "textarea", required: false },
];

const FormBuilder = ({ mode = "create", eventId, eventData, formData, currentUserId, onSuccess, onCancel }) => {
    const [selectedFields, setSelectedFields] = useState([]);

    useEffect(() => {
        if (mode === "edit" && formData?.field) {
            const fieldIds = formData.field
                .map((field) => {
                    const matchingField = AVAILABLE_FIELDS.find((availableField) => availableField.label === field.label);
                    return matchingField ? matchingField.id : null;
                })
                .filter((id) => id !== null);
            setSelectedFields(fieldIds);
        }
    }, [mode, formData]);

    const handleToggleField = (fieldId) => {
        setSelectedFields((prev) =>
            prev.includes(fieldId) ? prev.filter((id) => id !== fieldId) : [...prev, fieldId]
        );
    };

    const handleSubmit = async () => {
        if (selectedFields.length === 0) {
            alert("Please select at least one field.");
            return;
        }

        if (!eventId && !eventData) {
            alert("Event ID is missing.");
            return;
        }

        const fields = selectedFields.map((fieldId) => {
            const field = AVAILABLE_FIELDS.find((availableField) => availableField.id === fieldId);
            return {
                label: field.label,
                type: field.type,
                ...(field.options && { options: field.options }),
                required: field.required,
            };
        });

        try {
            if (mode === "edit") {
                const res = await fetch(`${API}/registrationForms/${formData._id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ field: fields }),
                });

                if (!res.ok) throw new Error("Failed to update form.");

                const updated = await res.json();
                if (onSuccess) onSuccess(updated);
            } else {
                let actualEventId = eventId;

                if (eventData) {
                    const newEvent = {
                        title: eventData.title,
                        categoryTags: eventData.categoryTags,
                        location: eventData.location,
                        eventDate: eventData.eventDate,
                        createdBy: currentUserId,
                        organisedBy: eventData.organisedBy,
                        shortDesc: eventData.shortDesc,
                        description: eventData.description,
                        status: "unpublished",
                    };

                    const eventRes = await fetch(`${API}/events`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(newEvent),
                    });

                    if (!eventRes.ok) throw new Error("Failed to create event.");
                    const createdEvent = await eventRes.json();
                    actualEventId = createdEvent._id;
                }

                const newForm = {
                    eventId: actualEventId,
                    field: fields,
                    isLocked: false,
                };

                const res = await fetch(`${API}/registrationForms`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newForm),
                });

                if (!res.ok) throw new Error("Failed to create form.");

                const created = await res.json();
                if (onSuccess) onSuccess(created);
            }
        } catch (err) {
            alert(err.message || `Failed to ${mode} form.`);
        }
    };

    return (
        <div className="form-builder-container">
            <div className="form-builder">
                <h2>Available Fields</h2>
                {AVAILABLE_FIELDS.map((field) => (
                    <div className="field-option" key={field.id}>
                        <input
                            type="checkbox"
                            id={field.id}
                            checked={selectedFields.includes(field.id)}
                            onChange={() => handleToggleField(field.id)}
                        />
                        <label htmlFor={field.id}>{field.label}</label>
                    </div>
                ))}
                <p className="note">* Select fields to include in your registration form preview.</p>
            </div>

            <div className="form-preview">
                <h2>Form Preview</h2>
                <form className="preview-form">
                    {selectedFields.map((fieldId) => {
                        const field = AVAILABLE_FIELDS.find((availableField) => availableField.id === fieldId);
                        if (!field) return null;
                        return (
                            <div className="preview-field" key={fieldId}>
                                <label>{field.label}</label>
                                {field.type === "select" ? (
                                    <select disabled>
                                        <option value="">Select {field.label.toLowerCase()}</option>
                                        {field.options?.map((option) => (
                                            <option key={option} value={option}>
                                                {option}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        type={field.type}
                                        placeholder={`Enter ${field.label.toLowerCase()}`}
                                        disabled
                                    />
                                )}
                            </div>
                        );
                    })}
                </form>

                <div className="button-bar">
                    <button className="save-btn" onClick={handleSubmit}>
                        {mode === "create" ? "Create Event" : "Save Changes"}
                    </button>
                    {onCancel && (
                        <button className="cancel-btn" onClick={onCancel}>
                            Cancel
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FormBuilder;
