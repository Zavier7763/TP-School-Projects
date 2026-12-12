import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 20 },
        shortDesc: { type: String, required: true, trim: true, maxlength: 100 },
        description: { type: String, required: true, trim: true },
        eventDate: { type: Date, required: true },
        location: { type: String, required: true, trim: true, maxlength: 30 },
        organisedBy: { type: String, required: true, trim: true, maxlength: 25 },
        categoryTags: {
            type: [String],
            default: [],
            validate: {
                validator: (v) => Array.isArray(v) && v.length > 0,
                message: "At least one category tag is required",
            },
        },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        createdAt: { type: Date, default: Date.now },
        status: { type: String, enum: ["unpublished", "open", "closed", "completed"], required: true, default: "unpublished" },
    },
);

export default mongoose.model("Event", eventSchema);