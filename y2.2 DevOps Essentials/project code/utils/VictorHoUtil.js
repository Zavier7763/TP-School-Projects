const fs = require('fs').promises;
const DB_PATH = 'utils/recipes.json';

async function readRecipes(req, res) {
    try {
        const data = await fs.readFile(DB_PATH, 'utf8');
        
        //Error case 1: JSON syntax error (corrupt file)
        let recipes;
        try {
            recipes = JSON.parse(data);
        } catch (parseError) {
            console.error("Database Syntax Error:", parseError);
            return res.status(500).json({ message: "System Error: Database is corrupt (Invalid JSON)." });
        }

        //Error case 2: Data integrity check if missing/incomplete fields. (fail fast)
        
        const isCorrupt = recipes.some(r => !r.id || !r.name);
        if (isCorrupt) {
            console.error("Database Integrity Violation");
            return res.status(500).json({ message: "System Error: Database contains incomplete records." });
        }

        //Filter & Search Logic
        
        let { keyword, difficulty, page } = req.query;

        // Error case 3: Input validation for valid difficulty and search length
        const validDiff = ['Easy', 'Medium', 'Hard'];
        if (difficulty && difficulty !== 'All' && !validDiff.includes(difficulty)) {
            return res.status(400).json({ message: "Invalid Input: Difficulty must be Easy, Medium, or Hard." });
        }
        
        if (keyword && keyword.length > 100) {
            return res.status(400).json({ message: "Invalid Input: Search term too long." });
        }

        //Apply Filters
        if (keyword) {
            const lowerKey = keyword.toLowerCase();
            recipes = recipes.filter(r => r.name.toLowerCase().includes(lowerKey));
        }

        if (difficulty && difficulty !== 'All') {
            recipes = recipes.filter(r => r.difficulty === difficulty);
        }

        //Pagination 

        const limit = 4; 
        const pageNum = parseInt(page) || 1; 

        // Calculate Totals
        const totalRecipes = recipes.length;
        const totalPages = Math.ceil(totalRecipes / limit);

        // Error case 4: Logical out-of-bounds, e.g. 4 page but attempt to access page 5, no error if 0 recipes (404)
        if (totalRecipes > 0 && pageNum > totalPages) {
            return res.status(404).json({ message: `Page ${pageNum} not found. Total pages: ${totalPages}` });
        }

        // Slice Recipes for Pagination
        const startIndex = (pageNum - 1) * limit;
        const endIndex = pageNum * limit;
        const paginatedRecipes = recipes.slice(startIndex, endIndex);

        //Return data to frontend
        return res.status(200).json({
            data: paginatedRecipes,
            currentPage: pageNum,
            totalPages: totalPages,
            totalRecipes: totalRecipes
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Critical Server Error." });
    }
}

async function getRecipeById(req, res) {
    try {
        const id = req.params.id;
        const data = await fs.readFile(DB_PATH, 'utf8');
        const recipes = JSON.parse(data);

        
        const recipe = recipes.find(r => r.id == id);

        if (recipe) {
            return res.status(200).json(recipe);
        } else {
            return res.status(404).json({ message: "Recipe not found." });
        }
    } catch (error) {
        return res.status(500).json({ message: "Error details." });
    }
}

module.exports = { readRecipes, getRecipeById };