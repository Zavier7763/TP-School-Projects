import express from "express";
import Registration from "../models/registration.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Registrations
 *     description: Event registration management
 */

/**
 * @swagger
 * /registrations:
 *   get:
 *     tags: [Registrations]
 *     summary: Get all registrations or filter by eventId/userId
 *     parameters:
 *       - in: query
 *         name: eventId
 *         schema:
 *           type: string
 *         description: Filter by event ID
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filter by user ID
 *     responses:
 *       200:
 *         description: List of registrations
 *       500:
 *         description: Server error
 */
router.get("/", async (req, res) => {
    try {
        const { eventId, userId } = req.query;
        const filter = {};

        if (eventId) filter.eventId = eventId;
        if (userId) filter.userId = userId;

        const registrations = await Registration.find(filter);
        res.json(registrations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /registrations:
 *   post:
 *     tags: [Registrations]
 *     summary: Create a new registration (requires authentication)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - eventId
 *               - userId
 *               - fieldAnswers
 *             properties:
 *               eventId:
 *                 type: string
 *                 description: Event ID (ObjectId)
 *               userId:
 *                 type: string
 *                 description: User ID (ObjectId)
 *               fieldAnswers:
 *                 type: object
 *                 additionalProperties:
 *                   type: string
 *                 description: Map of field labels to answers
 *     responses:
 *       201:
 *         description: Registration created successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post("/", async (req, res) => {
    try {
        const newRegistration = await Registration.create(req.body);
        res.status(201).json(newRegistration);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
