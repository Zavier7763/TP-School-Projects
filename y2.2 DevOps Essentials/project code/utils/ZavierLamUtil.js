const fs = require('fs').promises;
const path = require('path');

const RECIPES_FILE = path.join(__dirname, 'recipes.json');

async function updateRecipe(req, res) {
    try {
        const { id } = req.params;
        const {
            name,
            description,
            timeRequired,
            servings,
            difficulty,
            ingredients,
            steps
        } = req.body;

        let recipes = [];

        let fileContents;
        try {
            fileContents = await fs.readFile(RECIPES_FILE, 'utf8');
        } catch (err) {
            // File missing → 404; any other read error → 500
            if (err && err.code === 'ENOENT') {
                return res.status(404).json({ message: 'No recipes file found.' });
            }
            return res.status(500).json({message: 'Unable to read recipes file.' });
        }

        try {
            recipes = JSON.parse(fileContents);
        } catch (err) {
            return res.status(500).json({ message: 'Invalid recipes data.' });
        }

        if (!Array.isArray(recipes)) {
            return res.status(500).json({ message: 'Invalid recipes data.' });
        }

        const recipeIndex = recipes.findIndex(r => String(r.id) === String(id));

        if (recipeIndex === -1) {
            return res.status(404).json({ message: 'Recipe not found for that id.' });
        }

        recipes[recipeIndex] = {
            ...recipes[recipeIndex],
            name: name ?? recipes[recipeIndex].name,
            description: description ?? recipes[recipeIndex].description,
            timeRequired: timeRequired ?? recipes[recipeIndex].timeRequired,
            servings: servings ?? recipes[recipeIndex].servings,
            difficulty: difficulty ?? recipes[recipeIndex].difficulty,
            ingredients: Array.isArray(ingredients)
                ? ingredients
                : recipes[recipeIndex].ingredients,
            steps: Array.isArray(steps)
                ? steps
                : recipes[recipeIndex].steps
        };

        await fs.writeFile(
            RECIPES_FILE,
            JSON.stringify(recipes, null, 2),
            'utf8'
        );

        return res.status(200).json({
            message: "Recipe updated successfully!",
            recipe: recipes[recipeIndex]
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { updateRecipe };
