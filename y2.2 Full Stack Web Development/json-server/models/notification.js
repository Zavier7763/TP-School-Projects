import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
        senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        participantIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
        type: { type: String, enum: ["REMINDER", "UPDATE"], required: true },
        message: { type: String, required: true, trim: true },
        sentAt: { type: Date, default: Date.now },
    },
    {
        collection: "notifications",
        versionKey: false,
    }
);

export default mongoose.model("Notification", notificationSchema);
