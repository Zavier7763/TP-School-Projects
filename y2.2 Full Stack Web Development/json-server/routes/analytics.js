import express from "express";
import mongoose from "mongoose";
import UserActivity from "../models/userActivity.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Analytics
 *     description: User activity tracking
 */

/**
 * @swagger
 * /analytics/view:
 *   post:
 *     tags: [Analytics]
 *     summary: Track event view
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - eventId
 *             properties:
 *               userId:
 *                 type: string
 *               eventId:
 *                 type: string
 *     responses:
 *       200:
 *         description: View tracked
 *       400:
 *         description: Invalid input
 */
router.post("/view", async (req, res) => {
    try {
        const { userId, eventId } = req.body;

        if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(eventId)) {
            return res.status(400).json({ error: "Invalid userId or eventId" });
        }

        // Find or create user activity record
        let activity = await UserActivity.findOne({ userId });

        if (!activity) {
            activity = new UserActivity({ userId, viewedEvents: [] });
        }

        // Add view (limit to last 50 views to prevent unlimited growth)
        activity.viewedEvents.push({ eventId, viewedAt: new Date() });
        if (activity.viewedEvents.length > 50) {
            activity.viewedEvents = activity.viewedEvents.slice(-50);
        }

        await activity.save();

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Error tracking view:", error);
        return res.status(500).json({ error: "Failed to track view" });
    }
});

/**
 * @swagger
 * /analytics/category:
 *   post:
 *     tags: [Analytics]
 *     summary: Track category click
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - category
 *             properties:
 *               userId:
 *                 type: string
 *               category:
 *                 type: string
 *     responses:
 *       200:
 *         description: Category click tracked
 *       400:
 *         description: Invalid input
 */
router.post("/category", async (req, res) => {
    try {
        const { userId, category } = req.body;

        if (!mongoose.isValidObjectId(userId) || !category) {
            return res.status(400).json({ error: "Invalid userId or category" });
        }

        // Find or create user activity record
        let activity = await UserActivity.findOne({ userId });

        if (!activity) {
            activity = new UserActivity({ userId, clickedCategories: [] });
        }

        // Update category click count
        const existingCategory = activity.clickedCategories.find(c => c.category === category);

        if (existingCategory) {
            existingCategory.count += 1;
            existingCategory.lastClicked = new Date();
        } else {
            activity.clickedCategories.push({ category, count: 1, lastClicked: new Date() });
        }

        await activity.save();

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Error tracking category:", error);
        return res.status(500).json({ error: "Failed to track category" });
    }
});

/**
 * @swagger
 * /analytics/search:
 *   post:
 *     tags: [Analytics]
 *     summary: Track search query
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - query
 *             properties:
 *               userId:
 *                 type: string
 *               query:
 *                 type: string
 *     responses:
 *       200:
 *         description: Search tracked
 *       400:
 *         description: Invalid input
 */
router.post("/search", async (req, res) => {
    try {
        const { userId, query } = req.body;

        if (!mongoose.isValidObjectId(userId) || !query) {
            return res.status(400).json({ error: "Invalid userId or query" });
        }

        // Find or create user activity record
        let activity = await UserActivity.findOne({ userId });

        if (!activity) {
            activity = new UserActivity({ userId, searchQueries: [] });
        }

        // Add search query (limit to last 20 queries)
        activity.searchQueries.push({ query, timestamp: new Date() });
        if (activity.searchQueries.length > 20) {
            activity.searchQueries = activity.searchQueries.slice(-20);
        }

        await activity.save();

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Error tracking search:", error);
        return res.status(500).json({ error: "Failed to track search" });
    }
});

/**
 * @swagger
 * /analytics/registration:
 *   post:
 *     tags: [Analytics]
 *     summary: Track event registration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - eventId
 *             properties:
 *               userId:
 *                 type: string
 *               eventId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Registration tracked
 *       400:
 *         description: Invalid input
 */
router.post("/registration", async (req, res) => {
    try {
        const { userId, eventId } = req.body;

        if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(eventId)) {
            return res.status(400).json({ error: "Invalid userId or eventId" });
        }

        // Find or create user activity record
        let activity = await UserActivity.findOne({ userId });

        if (!activity) {
            activity = new UserActivity({ userId, registeredEvents: [] });
        }

        // Add registration
        const alreadyRegistered = activity.registeredEvents.find(
            r => r.eventId.toString() === eventId
        );

        if (!alreadyRegistered) {
            activity.registeredEvents.push({ eventId, registeredAt: new Date() });
        }

        await activity.save();

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Error tracking registration:", error);
        return res.status(500).json({ error: "Failed to track registration" });
    }
});

/**
 * @swagger
 * /analytics/user/{userId}:
 *   get:
 *     tags: [Analytics]
 *     summary: Get user activity data
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User activity data
 *       404:
 *         description: No activity found
 */
router.get("/user/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({ error: "Invalid userId" });
        }

        const activity = await UserActivity.findOne({ userId })
            .populate("viewedEvents.eventId", "title categoryTags")
            .populate("registeredEvents.eventId", "title categoryTags");

        if (!activity) {
            return res.status(404).json({ error: "No activity found" });
        }

        return res.status(200).json(activity);
    } catch (error) {
        console.error("Error fetching activity:", error);
        return res.status(500).json({ error: "Failed to fetch activity" });
    }
});

export default router;
