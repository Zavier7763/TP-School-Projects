import express from "express";
import mongoose from "mongoose";
import Notification from "../models/notification.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Notifications
 *     description: Notification management
 */

/**
 * @swagger
 * /notifications:
 *   get:
 *     tags: [Notifications]
 *     summary: Get all notifications or filter by eventId
 *     parameters:
 *       - in: query
 *         name: eventId
 *         schema:
 *           type: string
 *         description: Filter by event ID (optional)
 *     responses:
 *       200:
 *         description: List of notifications
 *       500:
 *         description: Server error
 */
router.get("/", async (req, res) => {
    try {
        const { eventId } = req.query;
        const filter = eventId ? { eventId } : {};

        const notifications = await Notification.find(filter);
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /notifications/{id}:
 *   get:
 *     tags: [Notifications]
 *     summary: Get a single notification by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification ID
 *     responses:
 *       200:
 *         description: Notification details
 *       400:
 *         description: Invalid ID format
 *       404:
 *         description: Notification not found
 *       500:
 *         description: Server error
 */
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid notification ID format." });
        }

        const notification = await Notification.findById(id);

        if (!notification) {
            return res.status(404).json({ error: "Notification not found." });
        }

        res.json(notification);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /notifications:
 *   post:
 *     tags: [Notifications]
 *     summary: Create a new notification
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - eventId
 *               - senderId
 *               - participantIds
 *               - type
 *               - message
 *             properties:
 *               eventId:
 *                 type: string
 *                 description: Event ID (ObjectId)
 *               senderId:
 *                 type: string
 *                 description: Sender User ID (ObjectId)
 *               participantIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of recipient User IDs
 *               type:
 *                 type: string
 *                 enum: [REMINDER, UPDATE]
 *                 description: Notification type
 *               message:
 *                 type: string
 *                 description: Notification message
 *     responses:
 *       201:
 *         description: Notification created successfully
 *       400:
 *         description: Invalid input
 *       500:
 *         description: Server error
 */
router.post("/", async (req, res) => {
    try {
        const newNotification = await Notification.create(req.body);
        res.status(201).json(newNotification);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /notifications/{id}:
 *   patch:
 *     tags: [Notifications]
 *     summary: Update a notification
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [REMINDER, UPDATE]
 *               message:
 *                 type: string
 *     responses:
 *       200:
 *         description: Notification updated successfully
 *       400:
 *         description: Invalid ID or input
 *       404:
 *         description: Notification not found
 *       500:
 *         description: Server error
 */
router.patch("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid notification ID format." });
        }

        const updatedNotification = await Notification.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedNotification) {
            return res.status(404).json({ error: "Notification not found." });
        }

        res.json(updatedNotification);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
