import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema(
    {
        eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        fieldAnswers: { type: Map, of: String, required: true },
        submittedAt: { type: Date, default: Date.now },
    },
    {
        collection: "registrations",
        versionKey: false,
    }
);

export default mongoose.model("Registration", registrationSchema);