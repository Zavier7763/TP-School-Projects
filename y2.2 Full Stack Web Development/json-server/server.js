import express from "express";
import cors from "cors";
import events from "./routes/event.js";
import users from "./routes/user.js";
import auth from "./routes/auth.js";
import registrationForms from "./routes/registrationForm.js";
import registrations from "./routes/registration.js";
import notifications from "./routes/notification.js";
import recommender from "./routes/recommender.js";
import analytics from "./routes/analytics.js";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config(); // Load environment variables from .env

const MONGO_URI = process.env.MONGO_URI;
const MONGO_DB_NAME = process.env.MONGO_DB_NAME || "project_backend";

mongoose
    .connect(MONGO_URI, { dbName: MONGO_DB_NAME })
    .then(() => console.log(`MongoDB Connected (db: ${MONGO_DB_NAME})`))
    .catch((err) => console.log(err));

// Define swagger options
const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "My API",
            version: "1.0.0",
            description: "API documentation for my project",
        },
    },
    apis: ["./routes/*.js"],
};

// Generate swagger documentation
const swaggerDocs = swaggerJsdoc(swaggerOptions);
// Use app.use() to mount the Swagger UI to /api-docs:

const PORT = process.env.PORT || 5050;

const server = express();
server.use(cors());
server.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

server.use(express.json());
server.use("/auth", auth);
server.use("/events", events);
server.use("/users", users);
server.use("/registrationForms", registrationForms);
server.use("/registrations", registrations);
server.use("/notifications", notifications);
server.use("/api/recommend", recommender);
server.use("/analytics", analytics);

function verifyAuth(req, res, next) {
    const auth = req.headers["authorization"] || "";
    const parts = auth.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer") {
        return res.status(401).json({ error: "Missing or invalid Authorization header." });
    }
    try {
        const decoded = jwt.verify(parts[1], process.env.JWT_SECRET || "dev_secret_change_me");
        req.user = decoded;
        return next();
    } catch (e) {
        return res.status(401).json({ error: "Invalid or expired token." });
    }
}

server.use((req, res, next) => {
    const isWrite = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);
    if (!isWrite) return next();

    if (req.path.startsWith("/registrations") || (req.path.startsWith("/users") && req.method === "PATCH")) {
        return verifyAuth(req, res, next);
    }
    return next();
});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
