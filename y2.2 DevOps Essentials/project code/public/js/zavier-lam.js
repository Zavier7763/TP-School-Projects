const updateModal = document.getElementById("update-recipe-modal");
const updateForm = document.getElementById("update-form");

const updateName = document.getElementById("update-name");
const updateDescription = document.getElementById("update-description");
const updateTimeRequired = document.getElementById("update-time-required");
const updateServings = document.getElementById("update-servings");
const updateDifficulty = document.getElementById("update-difficulty");

const updateIngredientList = document.getElementById("update-ingredient-list");
const updateStepList = document.getElementById("update-step-list");

const updateAddIngredientBtn = document.getElementById("update-add-ingredient-btn");
const updateAddStepBtn = document.getElementById("update-add-step-btn");

document.addEventListener('DOMContentLoaded', () => {
    try {
        const params = new URLSearchParams(window.location.search);
        const id = params.get('id');
        if (id) openUpdateModal(id);
    } catch (e) {
        console.error('Error processing URL parameters', e);
    }
});

let currentRecipeId = null;

async function openUpdateModal(recipeId) {
    currentRecipeId = recipeId;

    const res = await fetch("/recipes");
    if (!res.ok) {
        alert(`Could not load recipes (status ${res.status}).`);
        return;
    }

    const ctype = res.headers.get('content-type') || '';
    if (!ctype.includes('application/json')) {
        const text = await res.text();
        console.error('Expected JSON but got:', text);
        alert('Server returned unexpected data when loading recipes.');
        return;
    }

    let data;
    try {
        data = await res.json();
    } catch (err) {
        console.error('Failed to parse JSON response', err);
        alert('Invalid JSON from server.');
        return;
    }

    const recipe = data.find(r => String(r.id) === String(recipeId));

    if (!recipe) {
        alert("Recipe not found.");
        return;
    }

    updateName.value = recipe.name;
    updateDescription.value = recipe.description;
    updateTimeRequired.value = recipe.timeRequired;
    updateServings.value = recipe.servings;
    updateDifficulty.value = recipe.difficulty;

    updateIngredientList.innerHTML = "";
    recipe.ingredients.forEach((ing, index) => {
        addIngredientField(ing);
    });

    updateStepList.innerHTML = "";
    recipe.steps.forEach((step, index) => {
        addStepField(step);
    });

    updateModal.style.display = "block";
}

document.getElementById("update-back-arrow").addEventListener("click", () => {
    updateModal.style.display = "none";
});

function addIngredientField(value = "") {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `
        <input type="text" class="input-field ingredient-field" value="${value}">
        <button type="button" class="remove-btn">Remove</button>
    `;
    row.querySelector('.remove-btn').addEventListener('click', () => row.remove());
    updateIngredientList.appendChild(row);
}

function addStepField(value = "") {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `
        <input type="text" class="input-field step-field" value="${value}">
        <button type="button" class="remove-btn">Remove</button>
    `;
    row.querySelector('.remove-btn').addEventListener('click', () => row.remove());
    updateStepList.appendChild(row);
}

updateAddIngredientBtn.addEventListener("click", () => addIngredientField());
updateAddStepBtn.addEventListener("click", () => addStepField());

updateForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = updateName.value.trim();
    const description = updateDescription.value.trim();
    const timeRequired = updateTimeRequired.value.trim();
    const servingsVal = updateServings.value.trim();
    const difficulty = updateDifficulty.value;
    const ingredients = [...document.querySelectorAll(".ingredient-field")].map(i => i.value.trim());
    const steps = [...document.querySelectorAll(".step-field")].map(s => s.value.trim());

    const timePattern = /^(\s*\d+\s*(minutes|minute|mins|min|hours|hour|h)\b(\s*\d+\s*(minutes|minute|mins|min)\b)?|\s*\d+\s*h(\s*\d+\s*m)?\b)$/i;

    if (!name) return alert("Name is required.");
    if (!description) return alert("Description is required.");
    if (ingredients.length === 0 || ingredients.some(i => !i)) return alert("All ingredients must be filled.");
    if (steps.length === 0 || steps.some(s => !s)) return alert("All steps must be filled.");
    if (!timeRequired) return alert("Time Required is required.");
    if (!timePattern.test(timeRequired)) return alert("Enter a valid time (e.g., '20 minutes', '30 mins', '1 hour', '1h 30m').");
    if (!servingsVal || isNaN(servingsVal)) return alert("Servings is required.");
    const servingsNum = Number(servingsVal);
    if (!Number.isInteger(servingsNum)) return alert("Servings must be a whole number.");
    if (servingsNum <= 0) return alert("Servings must be a positive number.");
    if (!difficulty) return alert("Difficulty is required.");

    const body = {
        name,
        description,
        timeRequired,
        servings: Number(servingsVal),
        difficulty,
        ingredients,
        steps
    };

    try {
        const res = await fetch(`/update_recipe/${currentRecipeId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        let result = {};
        try {
            result = await res.json();
        } catch (err) {
            console.error('Non-JSON response from server', err);
        }

        if (res.status === 200) {
            alert("Recipe updated successfully!");
            updateModal.style.display = "none";
            window.location.reload();
        } else {
            alert(result.message || `Error updating recipe (status ${res.status}).`);
        }
    } catch (err) {
        console.error('Network or server error', err);
        alert('Failed to update recipe — network or server error.');
    }
});