import express from "express";
import mongoose from "mongoose";
import Event from "../models/event.js";
import Registration from "../models/registration.js";
import RegistrationForm from "../models/registrationForm.js";
import Notification from "../models/notification.js";
import User from "../models/user.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Events
 *     description: Event management
 */

// GET /events -> Retrieve all events (matches Event model fields)
/**
 * @swagger
 * /events:
 *   get:
 *     tags: [Events]
 *     summary: Retrieve all events
 *     description: Returns a list of all events
 *     responses:
 *       200:
 *         description: A list of events
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   title:
 *                     type: string
 *                   shortDesc:
 *                     type: string
 *                   description:
 *                     type: string
 *                   startDate:
 *                     type: string
 *                     format: date-time
 *                   endDate:
 *                     type: string
 *                     format: date-time
 *                   location:
 *                     type: string
 *                   organisedBy:
 *                     type: string
 *                   categoryTags:
 *                     type: array
 *                     items:
 *                       type: string
 *                   createdBy:
 *                     type: string
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                   status:
 *                     type: string
 *                     enum: ["unpublished", "open", "closed", "completed"]
 */
router.get("/", async (req, res) => {
    try {
        const events = await Event.find();
        return res.status(200).json(events);
    } catch (error) {
        return res.status(500).json({ error: "Failed to fetch events" });
    }
});

/**
 * @swagger
 * /events/{id}:
 *   get:
 *     tags: [Events]
 *     summary: Retrieve a single event by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event found
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Event not found
 */
router.get("/:id", async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ error: "Invalid event id." });
    }
    try {
        const event = await Event.findById(id);
        if (!event) return res.status(404).json({ error: "Event not found." });
        return res.status(200).json(event);
    } catch (error) {
        return res.status(500).json({ error: "Failed to fetch event" });
    }
});

/**
 * @swagger
 * /events:
 *   post:
 *     tags: [Events]
 *     summary: Create a new event
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - shortDesc
 *               - description
 *               - eventDate
 *               - location
 *               - organisedBy
 *               - categoryTags
 *               - createdBy
 *             properties:
 *               title:
 *                 type: string
 *               shortDesc:
 *                 type: string
 *               description:
 *                 type: string
 *               eventDate:
 *                 type: string
 *                 format: date-time
 *               location:
 *                 type: string
 *               organisedBy:
 *                 type: string
 *               categoryTags:
 *                 type: array
 *                 items:
 *                   type: string
 *               createdBy:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: ["unpublished", "open", "closed", "completed"]
 *     responses:
 *       201:
 *         description: Event created
 *       400:
 *         description: Invalid input
 */
router.post("/", async (req, res) => {
    try {
        const created = await Event.create(req.body);
        return res.status(201).json(created);
    } catch (error) {
        return res.status(400).json({ error: error.message || "Failed to create event" });
    }
});

/**
 * @swagger
 * /events/{id}:
 *   patch:
 *     tags: [Events]
 *     summary: Update an event
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               shortDesc:
 *                 type: string
 *               description:
 *                 type: string
 *               eventDate:
 *                 type: string
 *                 format: date-time
 *               location:
 *                 type: string
 *               organisedBy:
 *                 type: string
 *               categoryTags:
 *                 type: array
 *                 items:
 *                   type: string
 *               createdBy:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: ["unpublished", "open", "closed", "completed"]
 *     responses:
 *       200:
 *         description: Event updated
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Event not found
 */
router.patch("/:id", async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ error: "Invalid event id." });
    }
    try {
        const updated = await Event.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
        if (!updated) return res.status(404).json({ error: "Event not found." });
        return res.status(200).json(updated);
    } catch (error) {
        return res.status(400).json({ error: error.message || "Failed to update event" });
    }
});

/**
 * @swagger
 * /events/{id}:
 *   delete:
 *     tags: [Events]
 *     summary: Delete an event
 *     description: Deletes an event and all associated registrations, registration forms, notifications, and removes it from users' interested events
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event deleted
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Event not found
 */
router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ error: "Invalid event id." });
    }
    try {
        // Delete the event
        const deleted = await Event.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ error: "Event not found." });

        // Cascade delete all related data
        await Promise.all([
            Registration.deleteMany({ eventId: id }),
            RegistrationForm.deleteMany({ eventId: id }),
            Notification.deleteMany({ eventId: id }),
            // Remove event from all users' interestedEvents
            User.updateMany(
                { interestedEvents: id },
                { $pull: { interestedEvents: id } }
            ),
        ]);

        return res.status(200).json(deleted);
    } catch (error) {
        return res.status(500).json({ error: "Failed to delete event" });
    }
});

export default router;