const { Recipe } = require('../models/Recipe');
const fs = require('fs').promises;
const path = require('path');

const RECIPES_FILE = path.join('utils', 'recipes.json');
const TEMPLATE_FILE = path.join('utils', 'recipes.template.json');

async function createRecipe(req, res) {
    try {
        const { name, description, ingredients, steps, timeRequired, servings, difficulty } = req.body;
        const newRecipe = new Recipe(name, description, ingredients, steps, timeRequired, servings, difficulty);

        let recipes = [];

        try {
            const data = await fs.readFile(RECIPES_FILE, 'utf8');
            recipes = JSON.parse(data);
        } catch (err) {


            // If the recipes.json file doesn't exist, create it from recipes.template.json
            if (err.code === 'ENOENT') {
                const templateData = await fs.readFile(TEMPLATE_FILE, 'utf8');
                recipes = JSON.parse(templateData);
                await fs.writeFile(RECIPES_FILE, JSON.stringify(recipes, null, 2), 'utf8');
            } else {
                throw err;
            }
        }

        recipes.push(newRecipe);
        await fs.writeFile(RECIPES_FILE, JSON.stringify(recipes, null, 2), 'utf8');

        return res.status(201).json(recipes);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { createRecipe };