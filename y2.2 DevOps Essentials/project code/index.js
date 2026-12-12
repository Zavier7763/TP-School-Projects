var express = require('express');
var bodyParser = require("body-parser");
var app = express();
const logger = require('./logger');
const PORT = process.env.PORT || 5050
var startPage = "index.html";
const path = require("path");
const fs = require("fs").promises;

const RECIPES_PATH = path.join(__dirname, "utils", "recipes.json");

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static("./public"));
app.use('/utils', express.static("./utils"));

const statusMonitor = require('express-status-monitor');
app.use(statusMonitor());

const { createRecipe } = require('./utils/JeffSimUtil');
app.post('/create-recipe', createRecipe);
// Import Feature Logic
const { readRecipes, getRecipeById } = require('./utils/VictorHoUtil');

// Routes for Read Feature
app.get('/view-recipes', readRecipes);
app.get('/view-recipe/:id', getRecipeById);

app.get("/recipes", async (req, res) => {
    const data = await fs.readFile(RECIPES_PATH, "utf8");
    res.json(JSON.parse(data));
});

const { updateRecipe } = require('./utils/ZavierLamUtil');
app.put('/update_recipe/:id', updateRecipe);

server = app.listen(PORT, function () {
    const address = server.address();
    if (address) {
        const baseUrl = `http://${address.address == "::" ? 'localhost' : address.address}:${address.port}`;
        console.log(`Demo project at: ${baseUrl}`);
        logger.info(`Demo project at: ${baseUrl}!`);
        logger.error(`Example of error log`)
    }
});

module.exports = { app, server };
