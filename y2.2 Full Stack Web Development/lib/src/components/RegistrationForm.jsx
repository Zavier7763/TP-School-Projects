import React, { useMemo, useState } from "react";
import "../styles/RegistrationForm.css";

const initValues = (fields) => {
    const obj = {};
    for (const field of fields || []) {
        obj[field.label] = "";
    }
    return obj;
};

const RegistrationForm = ({ fields = [], onSubmit }) => {
    const [values, setValues] = useState(() => initValues(fields));

    const requiredLabels = useMemo(
        () => new Set(fields.filter((field) => field.required).map((field) => field.label)),
        [fields]
    );

    const setField = (label, value) => {
        setValues((prev) => ({ ...prev, [label]: value }));
    };

    const validate = () => {
        for (const label of requiredLabels) {
            const value = values[label];
            if (value === null || value === undefined || String(value).trim() === "") {
                return `Please fill in: ${label}`;
            }
        }
        return "";
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const err = validate();
        if (err) {
            alert(err);
            return;
        }

        onSubmit?.(values);
    }

    return (
        <form onSubmit={handleSubmit}>
            {fields.map((field) => {
                const key = field.label;

                if (field.type === "text" || field.type === "email" || field.type === "number") {
                    return (
                        <div key={key} style={{ marginBottom: 12 }}>
                            <label className="registration-form-label">
                                {field.label} {field.required ? <span className="registration-form-required">*</span> : null}
                            </label>

                            <input
                                className="registration-form-input"
                                type={field.type}
                                value={values[key] ?? ""}
                                onChange={(event) => setField(key, event.target.value)}
                                required={!!field.required}
                            />
                        </div>
                    );
                }

                if (field.type === "select") {
                    return (
                        <div key={key} style={{ marginBottom: 12 }}>
                            <label className="registration-form-label">
                                {field.label} {field.required ? <span className="registration-form-required">*</span> : null}
                            </label>

                            <select
                                className="registration-form-input"
                                value={values[key] ?? ""}
                                onChange={(event) => setField(key, event.target.value)}
                                required={!!field.required}
                            >
                                <option value="" disabled>
                                    Select an option
                                </option>
                                {(field.options || []).map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>
                    );
                }

                if (field.type === "radio") {
                    return (
                        <div key={key} style={{ marginBottom: 12 }}>
                            <div className="registration-form-label">
                                {field.label} {field.required ? <span className="registration-form-required">*</span> : null}
                            </div>

                            <div className="registration-form-radio-row">
                                {(field.options || []).map((option) => (
                                    <label key={option} className="registration-form-radio-item">
                                        <input
                                            type="radio"
                                            name={key}
                                            value={option}
                                            checked={values[key] === option}
                                            onChange={() => setField(key, option)}
                                            required={!!field.required}
                                        />
                                        <span>{option}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    );
                }

                if (field.type === "textarea") {
                    return (
                        <div key={key} style={{ marginBottom: 12 }}>
                            <label className="registration-form-label">
                                {field.label} {field.required ? <span className="registration-form-required">*</span> : null}
                            </label>

                            <textarea
                                className="registration-form-textarea"
                                value={values[key] ?? ""}
                                onChange={(event) => setField(key, event.target.value)}
                                required={!!field.required}
                            />
                        </div>
                    );
                }

                return null;
            })}

            <div className="registration-form-button-bar">
                <button className="registration-form-submit-btn" type="submit">
                    Submit Registration
                </button>
            </div>
        </form>
    );
};

export default RegistrationForm;
