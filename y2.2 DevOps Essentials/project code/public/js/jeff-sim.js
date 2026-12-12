const modal = document.getElementById("create-recipe-modal");
const openBtn = document.getElementById("open-create-recipe-modal");
const backArrow = document.getElementById("create-back-arrow");

// Modal open/close
openBtn.onclick = () => {
    modal.style.display = "block";
};

backArrow.onclick = () => {
    modal.style.display = "none";
};


// Ingredients dynamic add/remove
const ingredientList = document.getElementById("ingredient-list");
const addIngredientBtn = document.getElementById("add-ingredient-btn");

function addIngredient(value = "") {
    const row = document.createElement("div");
    row.className = "row";

    row.innerHTML = `
        <input type="text" class="input-field ingredient-input" value="${value}">
        <button class="remove-btn">Remove</button>
    `;

    row.querySelector(".remove-btn").addEventListener("click", () => {
        row.remove();
    });

    ingredientList.appendChild(row);
}
addIngredient();

addIngredientBtn.addEventListener("click", () => addIngredient());


// Steps dynamic add/remove
const stepList = document.getElementById("step-list");
const addStepBtn = document.getElementById("add-step-btn");

function addStep(value = "") {
    const row = document.createElement("div");
    row.className = "row";

    row.innerHTML = `
        <input type="text" class="input-field step-input" value="${value}">
        <button class="remove-btn">Remove</button>
    `;

    row.querySelector(".remove-btn").addEventListener("click", () => {
        row.remove();
    });

    stepList.appendChild(row);
}

addStepBtn.addEventListener("click", () => addStep());
addStep();


// Form input validation
document.getElementById("create-form").addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("create-name").value.trim();
    const description = document.getElementById("create-description").value.trim();
    const ingredients = [...document.querySelectorAll("#ingredient-list input")].map(i => i.value.trim());
    const steps = [...document.querySelectorAll("#step-list input")].map(s => s.value.trim());
    const timeRequired = document.getElementById("create-time-required").value.trim();
    const servings = document.getElementById("create-servings").value.trim();
    const difficulty = document.getElementById("create-difficulty").value;

    const timePattern = /^(\d+\s*(h|hr|hour|hrs|hours))?(\s*\d+\s*(m|min|mins|minute|minutes))?$/i;

    if (!name) return alert("Name is required.");
    if (!description) return alert("Description is required.");
    if (ingredients.length === 0 || ingredients.some(i => !i)) return alert("All ingredients must be filled.");
    if (steps.length === 0 || steps.some(s => !s)) return alert("All steps must be filled.");
    if (!timeRequired) return alert("Time Required is required.");
    if (!timePattern.test(timeRequired)) return alert("Enter a valid time (e.g., '20 minutes', '30 mins', '1 hour', '1h 30m').");
    if (!servings || isNaN(servings)) return alert("Servings is required.");
    if (Number(servings) <= 0) return alert("Servings must be a positive number.");
    if (!difficulty) return alert("Difficulty is required.");

    const recipe = {
        name,
        description,
        ingredients,
        steps,
        timeRequired,
        servings,
        difficulty
    };

    fetch("/create-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(recipe)
    })
        .then(res => res.json())
        .then(data => {
            alert("Recipe created successfully!");
            console.log(data);

            document.getElementById("create-recipe-modal").style.display = "none";
            document.getElementById("create-form").reset();
            document.getElementById("ingredient-list").innerHTML = "";
            document.getElementById("step-list").innerHTML = "";
            window.location.reload();
        })
        .catch(err => {
            alert("Error creating recipe.");
            console.error(err);
        });
});