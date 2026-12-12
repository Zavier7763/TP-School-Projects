import express from "express";
import OpenAI from "openai";
import Event from "../models/event.js";
import UserActivity from "../models/userActivity.js";

const router = express.Router();

// Initialize OpenAI client lazily
let openai = null;
const getOpenAI = () => {
    if (!openai) {
        openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }
    return openai;
};

/**
 * @swagger
 * tags:
 *   - name: Recommender
 *     description: AI-powered event recommendations
 */

/**
 * @swagger
 * /recommender:
 *   post:
 *     tags: [Recommender]
 *     summary: Get AI-powered event recommendations
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User ID for personalized recommendations (optional)
 *               interests:
 *                 type: array
 *                 items:
 *                   type: string
 *               dateRange:
 *                 type: string
 *                 enum: ["week", "month", "3months"]
 *               location:
 *                 type: string
 *     responses:
 *       200:
 *         description: Recommendations with AI-generated message
 *       500:
 *         description: Server error
 */
router.post("/", async (req, res) => {
    try {
        const { interests, dateRange, location, userId } = req.body;

        let userProfile = {
            interests: interests || [],
            preferences: { dateRange }
        };

        if (userId) {
            try {
                const userActivity = await UserActivity.findOne({ userId });

                if (userActivity) {
                    userProfile.activity = {
                        topCategories: userActivity.clickedCategories
                            .sort((a, b) => b.count - a.count)
                            .slice(0, 5)
                            .map(c => `${c.category} (clicked ${c.count} times)`),
                        recentViews: userActivity.viewedEvents.slice(-10).length,
                        registeredCount: userActivity.registeredEvents.length,
                        recentSearches: userActivity.searchQueries.slice(-5).map(s => s.query)
                    };

                    console.log(`User profile for ${userId}:`, userProfile);
                }
            } catch (activityError) {
                console.warn("Failed to fetch user activity:", activityError.message);
            }
        }

        const filter = { status: "open" };

        if (dateRange) {
            const now = new Date();
            const endDate = new Date();

            if (dateRange === "week") {
                endDate.setDate(now.getDate() + 7);
            } else if (dateRange === "month") {
                endDate.setDate(now.getDate() + 30);
            } else if (dateRange === "3months") {
                endDate.setDate(now.getDate() + 90);
            } else {
                endDate.setDate(now.getDate() + 30);
            }

            filter.eventDate = { $gte: now, $lte: endDate };
        } else {
            const now = new Date();
            const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
            filter.eventDate = { $gte: now, $lte: endDate };
        }

        const allEvents = await Event.find(filter).limit(20);

        if (allEvents.length === 0) {
            return res.status(200).json({
                message: "No events found matching your preferences. Try adjusting your filters!",
                recommendations: []
            });
        }

        let recommendations = [];
        let message = "Here are some great events we think you'll love!";

        try {
            if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your_openai_api_key_here") {
                throw new Error("OpenAI API key not configured");
            }

            const ai = getOpenAI();

            const eventsList = allEvents.map(e =>
                `- ID: ${e._id} | ${e.title} (${e.categoryTags.join(", ")}): Location: ${e.location}, Date: ${e.eventDate}, Organizer: ${e.organisedBy}`
            ).join('\n');

            const prompt = `You are an event recommendation expert. 
Based on the user's preferences and available events from our database, recommend the top 5 best events.

USER PROFILE:
- Interests: ${userProfile.interests.join(", ") || 'Not specified'}
- Date Range Preference: ${userProfile.preferences.dateRange || 'flexible'}
${userProfile.activity ? `
- Previously clicked categories: ${userProfile.activity.topCategories.join(", ")}
- Events viewed: ${userProfile.activity.recentViews}
- Events registered for: ${userProfile.activity.registeredCount}
- Recent searches: ${userProfile.activity.recentSearches.join(", ") || 'none'}
` : ''}

AVAILABLE EVENTS:
${eventsList}

Return your response as ONLY a valid JSON object with this exact structure:
{
  "message": "A friendly 1-2 sentence recommendation message based on their profile",
  "recommendations": [
    {
            "eventId": "EXACT ID from the list above",
      "title": "Event title",
      "reason": "Why this event is perfect for them (1-2 sentences)"
    }
  ]
}

Important:
- Recommend exactly 5 events or fewer if less available
- Use EXACT eventIds from the list
- Match recommendations to their interests and activity patterns
- Return ONLY valid JSON, no markdown or extra text`;

            const aiCompletion = await ai.chat.completions.create({
                model: "gpt-3.5-turbo",
                response_format: { type: "json_object" },
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 1000,
            });

            const aiResponseText = aiCompletion.choices[0].message.content;
            console.log("AI Response:", aiResponseText);

            const aiData = JSON.parse(aiResponseText);
            message = aiData.message;

            recommendations = aiData.recommendations.map(rec => {
                const event = allEvents.find(e => e._id.toString() === rec.eventId);
                if (!event) return null;

                return {
                    _id: event._id,
                    title: event.title,
                    shortDesc: event.shortDesc,
                    description: event.description,
                    eventDate: event.eventDate,
                    location: event.location,
                    organisedBy: event.organisedBy,
                    categoryTags: event.categoryTags,
                    createdBy: event.createdBy,
                    status: event.status,
                    reason: rec.reason
                };
            }).filter(r => r !== null);

        } catch (aiError) {
            console.warn("AI recommendation failed, using fallback:", aiError.message);

            const filter2 = { status: "open" };
            if (userProfile.interests.length > 0) {
                filter2.categoryTags = { $in: userProfile.interests };
            }

            const fallbackEvents = await Event.find(filter2).limit(5);

            recommendations = fallbackEvents.map(event => ({
                _id: event._id,
                title: event.title,
                shortDesc: event.shortDesc,
                description: event.description,
                eventDate: event.eventDate,
                location: event.location,
                organisedBy: event.organisedBy,
                categoryTags: event.categoryTags,
                createdBy: event.createdBy,
                status: event.status,
                reason: `This ${event.categoryTags.join(", ")} event matches your interests.`
            }));

            message = `Based on your interests, here are some events we found for you!`;
        }

        return res.status(200).json({
            message: message,
            recommendations: recommendations
        });

    } catch (error) {
        console.error("Recommendation error:", error);
        return res.status(500).json({
            error: error.message || "Failed to get recommendations"
        });
    }
});

export default router;
