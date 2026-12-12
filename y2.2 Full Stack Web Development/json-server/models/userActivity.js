import mongoose from "mongoose";

const userActivitySchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
        viewedEvents: [
            {
                eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event" },
                viewedAt: { type: Date, default: Date.now },
                _id: false
            }
        ],
        clickedCategories: [
            {
                category: { type: String, required: true },
                count: { type: Number, default: 1 },
                lastClicked: { type: Date, default: Date.now },
                _id: false
            }
        ],
        searchQueries: [
            {
                query: { type: String, required: true },
                timestamp: { type: Date, default: Date.now },
                _id: false
            }
        ],
        registeredEvents: [
            {
                eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event" },
                registeredAt: { type: Date, default: Date.now },
                _id: false
            }
        ],
    },
    {
        collection: "userActivity",
        versionKey: false,
    }
);

export default mongoose.model("userActivity", userActivitySchema);
