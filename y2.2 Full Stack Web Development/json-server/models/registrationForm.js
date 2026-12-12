import mongoose from "mongoose";

const fieldSchema = new mongoose.Schema(
    {
        label: { type: String, required: true, trim: true },
        type: { type: String, required: true, enum: ["text", "email", "textarea", "select"] },
        required: { type: Boolean, default: false },
        options: [{ type: String }], // For select type fields
    },
    { _id: false }
);

const registrationFormSchema = new mongoose.Schema(
    {
        eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
        field: { type: [fieldSchema], required: true },
        isLocked: { type: Boolean, default: false },
    },
    {
        collection: "registrationForms",
        versionKey: false,
    }
);

export default mongoose.model("RegistrationForm", registrationFormSchema);
