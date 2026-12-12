import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Authentication
 */

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

function signToken(user) {
    const payload = {
        userId: user.userId,
        username: user.username,
        role: user.role || "student",
    };
    return jwt.sign(payload, JWT_SECRET, { expiresIn: "2h" });
}

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful, returns token and user
 *       400:
 *         description: Missing credentials
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", async (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required." });
    }

    try {
        const found = await User.findOne({ username });
        if (!found || found.password !== password) {
            return res.status(401).json({ error: "Invalid credentials." });
        }

        const token = signToken(found);
        return res.json({ token, user: found });
    } catch (error) {
        return res.status(500).json({ error: "Login failed." });
    }
});

/**
 * @swagger
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - username
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Registration successful, returns token and user
 *       400:
 *         description: Missing fields
 *       409:
 *         description: Email or username already taken
 */
router.post("/register", async (req, res) => {
    const { email, username, password } = req.body || {};
    if (!email || !username || !password) {
        return res.status(400).json({ error: "Email, username and password are required." });
    }

    try {
        const emailTaken = await User.findOne({ email: email.toLowerCase() });
        if (emailTaken) return res.status(409).json({ error: "Email is already registered." });

        const usernameTaken = await User.findOne({ username });
        if (usernameTaken) return res.status(409).json({ error: "Username is already taken." });

        const newUser = await User.create({
            email: String(email).trim().toLowerCase(),
            username: String(username).trim(),
            password,
            role: "student",
            profileVisibility: "public",
            interestedEvents: [],
        });

        const token = signToken(newUser);
        return res.status(201).json({ token, user: newUser });
    } catch (error) {
        return res.status(400).json({ error: error.message || "Registration failed." });
    }
});

export default router;
