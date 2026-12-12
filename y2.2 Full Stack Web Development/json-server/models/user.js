import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, trim: true, unique: true },
        email: { type: String, required: true, trim: true, unique: true, lowercase: true },
        password: { type: String, required: true },
        role: { type: String, enum: ["student", "admin"], required: true, default: "student" },
        profileVisibility: { type: String, enum: ["public", "private"], required: true, default: "public" },
        interestedEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: "Event" }],
    },
    {
        versionKey: false,
    }
);

export default mongoose.model("User", userSchema);
