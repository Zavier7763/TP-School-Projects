document.addEventListener("DOMContentLoaded", () => {
    const itemsTableBody = document.querySelector(".items_table tbody");
    const addItemForm = document.querySelector("form");

    function fetchExistingItems() {
        fetch('/display_existing_items')
            .then(response => {
                if (!response.ok) {
                    throw new Error("Error, cant fetch items.");
                }
                return response.json();
            })
            .then(data => {
                itemsTableBody.innerHTML = "";
                data.forEach(item => {
                    const row = document.createElement("tr");
                    row.innerHTML = `
                        <td>${item.item_name}</td>
                        <td>$${item.item_cost}</td>
                        <td>${item.availability}</td>
                        <td>${item.item_quantity}</td>
                        <td>
                            <a href="edit_items_page.html?id=${item.item_id}" class="edit_link">
                                <button class="edit_button">Edit</button>
                            </a>
                            <button class="delete_button" data-id="${item.item_id}">Delete</button>
                        </td>
                    `;
                    itemsTableBody.appendChild(row);
                });
                addDeleteEventListeners();
            })
            .catch(error => console.error("Error, cant fetch items:", error));
    }

    addItemForm.addEventListener("submit", event => {
        event.preventDefault();

        const confirmed = confirm("Do you want to add this item?");
        if (!confirmed) {
            return;
        }

        const formData = new FormData(addItemForm);
        const itemData = {
            item_name: formData.get("item_name"),
            item_cost: parseFloat(formData.get("item_cost")),
            item_image: formData.get("item_image"),
            availability: formData.get("item_availability") === "Available" ? 1 : 0,
            item_quantity: parseInt(formData.get("item_quantity"))
        };

        fetch('/add_item', {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(itemData)
        })
            .then(response => {
                if (!response.ok) {
                    return response.json().then(error => {
                        throw new Error(error.message);
                    });
                }
                return response.json();
            })
            .then(() => {
                alert("Item has been successfully added");
                addItemForm.reset();
                fetchExistingItems();
            })
            .catch(error => alert("Error, cant add item: " + error.message));
    });

    function addDeleteEventListeners() {
        const deleteButtons = document.querySelectorAll(".delete_button");
        deleteButtons.forEach(button => {
            button.addEventListener("click", () => {
                const confirmed = confirm(
                    "Are you sure you want to delete this item?"
                );
                if (confirmed) {
                    const itemIdToDelete = button.getAttribute("data-id");
                    fetch(`/delete_item/${itemIdToDelete}`, {
                        method: "DELETE",
                    })
                        .then(response => {
                            if (!response.ok) {
                                throw new Error("Failed to delete item.");
                            }
                            return response.json();
                        })
                        .then(() => {
                            alert("Item deleted successfully!");
                            fetchExistingItems();
                        })
                        .catch(error =>
                            alert("Error deleting item: " + error.message)
                        );
                }
            });
        });
    }

    fetchExistingItems();
});
