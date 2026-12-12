class Recipe {
    constructor(name, description, ingredients, steps, timeRequired, servings, difficulty) {
        this.name = name;
        this.description = description;
        this.ingredients = ingredients;
        this.steps = steps;
        this.timeRequired = timeRequired;
        this.servings = servings;
        this.difficulty = difficulty;

        const timestamp = new Date().getTime();
        const random = Math.floor(Math.random() * 1000);
        this.id = timestamp + "" + random.toString().padStart(3, '0');
    }
}

module.exports = { Recipe };