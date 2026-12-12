//Set inital page
let currentPage = 1;

document.addEventListener('DOMContentLoaded', () => {

    fetchRecipes(1);
});

// Triggered by Search/Filter inputs (Resets to page 1)
function resetSearch() {
    currentPage = 1;
    fetchRecipes(1);
}

// Fetch Recipes with current filters and page
async function fetchRecipes(page) {
    try {
        const keyword = document.getElementById('searchInput').value;
        const difficulty = document.getElementById('difficultyFilter').value;
        const params = new URLSearchParams();
        if (keyword) params.append('keyword', keyword);
        if (difficulty && difficulty !== 'All') params.append('difficulty', difficulty);


        params.append('page', page);

        const url = `/view-recipes?${params.toString()}`;
        const response = await fetch(url);
        const data = await response.json();

        const container = document.getElementById('recipe-container');
        container.innerHTML = '';

        // Error handling
        if (!response.ok) {
            container.innerHTML = `
                <div>
                    <h3>⚠ Error ${response.status}</h3>
                    <p>${data.message}</p>
                </div>
            `;
            // Disable buttons on error
            updatePaginationControls(0, 0);
            return;
        }

        // No recipes found case
        if (data.data.length === 0) {
            container.innerHTML = '<p style="grid-column: span 2; text-align: center; color: #b9bbbe;">No recipes found.</p>';
            updatePaginationControls(0, 0);
            return;
        }

        // Render Recipes cards
        data.data.forEach(recipe => {
            const html = `
                <div class="recipe-card">
                    <div class="card-header">
                        <h3>${recipe.name}</h3>
                    <span class="edit-icon" onclick="openEditPage('${recipe.id}')">✎</span>
                    </div>
                    <div class="card-body">
                        <p class="label">Description</p>
                        <p class="desc">${recipe.description}</p>
                        <button class="btn-view" onclick="viewDetails('${recipe.id}')">View</button>
                    </div>
                    <div class="meta-row">
                        <span>${recipe.timeRequired}</span>
                        <span>Servings: ${recipe.servings}</span>
                        <span>${recipe.difficulty}</span>
                    </div>
                </div>
            `;
            container.innerHTML += html;
        });

        // Update Pagination UI
        currentPage = data.currentPage;
        updatePaginationControls(data.currentPage, data.totalPages);

    } catch (error) {
        console.error("Network Error:", error);
    }
}

function updatePaginationControls(current, total) {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageInfo = document.getElementById('pageInfo');

    if (total === 0) {
        pageInfo.innerText = "Page 0 of 0";
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        return;
    }

    pageInfo.innerText = `Page ${current} of ${total}`;

    // Logic to enable/disable buttons
    prevBtn.disabled = (current === 1);
    nextBtn.disabled = (current === total);
}


function changePage(direction) {
    const newPage = currentPage + direction;
    fetchRecipes(newPage);
}

async function viewDetails(id) {
    try {
        const response = await fetch(`/view-recipe/${id}`);
        const recipe = await response.json();
        if (response.ok) {
            document.getElementById('main-list-view').style.display = 'none';
            document.getElementById('recipe-details-view').style.display = 'block';
            document.getElementById('detail-name').innerText = recipe.name;
            document.getElementById('detail-time').innerText = `Time Required: ${recipe.timeRequired}`;
            document.getElementById('detail-servings').innerText = `Servings: ${recipe.servings}`;
            document.getElementById('detail-difficulty').innerText = `Difficulty: ${recipe.difficulty}`;
            document.getElementById('detail-ingredients').innerHTML = recipe.ingredients.map(i => `<li>${i}</li>`).join('');
            document.getElementById('detail-steps').innerHTML = recipe.steps.map(s => `<li>${s}</li>`).join('');
        }
    } catch (error) { console.error(error); }
}

function goBack() {
    document.getElementById('main-list-view').style.display = 'block';
    document.getElementById('recipe-details-view').style.display = 'none';
}

function openEditPage(id) {
    openUpdateModal(id);
}