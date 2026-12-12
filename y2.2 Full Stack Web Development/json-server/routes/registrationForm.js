import express from "express";
import mongoose from "mongoose";
import RegistrationForm from "../models/registrationForm.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: RegistrationForms
 *     description: Registration form management
 */

/**
 * @swagger
 * /registrationForms:
 *   get:
 *     summary: Get all registration forms or filter by eventId
 *     tags: [RegistrationForms]
 *     parameters:
 *       - in: query
 *         name: eventId
 *         schema:
 *           type: string
 *         description: Event ID to filter forms (optional)
 *     responses:
 *       200:
 *         description: List of registration forms
 *       500:
 *         description: Server error
 */
router.get("/", async (req, res) => {
    try {
        const { eventId } = req.query;
        const filter = eventId ? { eventId } : {};

        const forms = await RegistrationForm.find(filter);
        res.json(forms);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /registrationForms/{id}:
 *   get:
 *     summary: Get a single registration form by ID
 *     tags: [RegistrationForms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Form ID
 *     responses:
 *       200:
 *         description: Registration form
 *       400:
 *         description: Invalid ID format
 *       404:
 *         description: Form not found
 *       500:
 *         description: Server error
 */
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid form ID format." });
        }

        const form = await RegistrationForm.findById(id);

        if (!form) {
            return res.status(404).json({ error: "Registration form not found." });
        }

        res.json(form);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /registrationForms:
 *   post:
 *     summary: Create a new registration form
 *     tags: [RegistrationForms]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - eventId
 *               - fields
 *             properties:
 *               eventId:
 *                 type: string
 *                 description: Event ID (ObjectId)
 *               fields:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     label:
 *                       type: string
 *                     type:
 *                       type: string
 *                       enum: [text, email, textarea, select]
 *                     required:
 *                       type: boolean
 *                     options:
 *                       type: array
 *                       items:
 *                         type: string
 *               isLocked:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Registration form created
 *       400:
 *         description: Invalid input
 *       500:
 *         description: Server error
 */
router.post("/", async (req, res) => {
    try {
        const newForm = await RegistrationForm.create(req.body);
        res.status(201).json(newForm);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /registrationForms/{id}:
 *   patch:
 *     summary: Update a registration form
 *     tags: [RegistrationForms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Form ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fields:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     label:
 *                       type: string
 *                     type:
 *                       type: string
 *                       enum: [text, email, textarea, select]
 *                     required:
 *                       type: boolean
 *                     options:
 *                       type: array
 *                       items:
 *                         type: string
 *               isLocked:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Form updated successfully
 *       400:
 *         description: Invalid ID or input
 *       404:
 *         description: Form not found
 *       500:
 *         description: Server error
 */
router.patch("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid form ID format." });
        }

        const updatedForm = await RegistrationForm.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedForm) {
            return res.status(404).json({ error: "Registration form not found." });
        }

        res.json(updatedForm);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
