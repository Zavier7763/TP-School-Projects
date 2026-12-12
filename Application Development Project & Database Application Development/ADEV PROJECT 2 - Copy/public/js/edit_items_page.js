document.addEventListener("DOMContentLoaded", () => {
    const itemId = new URLSearchParams(window.location.search).get("id");
    const editForm = document.getElementById("editItemForm");
    const quantityTableBody = document.querySelector(".quantity_table tbody");
    const itemsTableBody = document.querySelector(".items_table tbody");

    function fetchItemDetails() {
        fetch(`/display_edit_item/${itemId}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error("Error, cant fetch item details.");
                }
                return response.json();
            })
            .then(data => {
                document.getElementById("item_name").value = data.item_name;
                document.getElementById("item_cost").value = data.item_cost;
                document.getElementById("item_quantity").value = data.item_quantity;
                document.getElementById("item_image").value = data.item_image;
                document.getElementById("item_availability").value =
                    data.availability === 1 ? "Available" : "Out of Stock";
            })
            .catch(error => alert("Error, cant fetch item details: " + error.message));
    }

    function fetchVendingMachineQuantities() {
        fetch(`/display_manage_quantity/${itemId}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error("Error, cant fetch vending machine quantities.");
                }
                return response.json();
            })
            .then(data => {
                quantityTableBody.innerHTML = "";

                data.forEach(row => {
                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td>${row.school}, Block ${row.block}, Floor ${row.floor}</td>
                        <td>${row.item_name}</td>
                        <td>
                            <form id="form-${row.vending_machine_id}" class="vending_machine_quantity">
                                <input type="hidden" name="vending_machine_id" value="${row.vending_machine_id}">
                                <input type="hidden" name="item_id" value="${row.item_id}">
                                <input type="number" name="quantity" value="${row.quantity}" min="0" required>
                            </form>
                        </td>
                        <td>
                            <button type="submit" form="form-${row.vending_machine_id}" class="update_quantity_button">Save</button>
                        </td>
                    `;
                    quantityTableBody.appendChild(tr);
                });

                addSaveEventListeners();
            })
            .catch(error =>
                alert("Error, cant fetch vending machine quantities: " + error.message)
            );
    }

    function fetchExistingItems() {
        fetch("/display_existing_items")
            .then(response => {
                if (!response.ok) {
                    throw new Error("Error, cant fetch existing items.");
                }
                return response.json();
            })
            .then(data => {
                itemsTableBody.innerHTML = "";

                data.forEach(item => {
                    const tr = document.createElement("tr");
                    tr.innerHTML = `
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
                    itemsTableBody.appendChild(tr);
                });

                addDeleteEventListeners();
            })
            .catch(error => alert("Error, cant fetch existing items: " + error.message));
    }

    editForm.addEventListener("submit", event => {
        event.preventDefault();
            const confirmed = confirm("Do you want to update this item?");
        if (confirmed) {
            const formData = new FormData(editForm);
            const updatedData = {
                item_id: itemId,
                item_name: formData.get("item_name"),
                item_cost: parseFloat(formData.get("item_cost")),
                item_image: formData.get("item_image"),
                availability: formData.get("item_availability") === "Available" ? 1 : 0,
                item_quantity: parseInt(formData.get("item_quantity"), 10),
            };
    
            fetch("/edit_item", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updatedData),
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Error, cant update item.");
                    }
                    return response.json();
                })
                .then(() => {
                    alert("Item has been successfully updated");
                    fetchItemDetails();
                })
                .catch(error => {
                    alert("Error, cant update item: " + error.message);
                });
        }
    });
    

    function addSaveEventListeners() {
        const saveButtons = document.querySelectorAll(".update_quantity_button");
        saveButtons.forEach(button => {
            button.addEventListener("click", event => {
                event.preventDefault();
                    const confirmed = confirm("Do you want to update the quantity?");
                if (confirmed) {
                    const form = document.getElementById(button.getAttribute("form"));
                    const formData = new FormData(form);
                    const updatedQuantity = {
                        vending_machine_id: parseInt(formData.get("vending_machine_id"), 10),
                        item_id: parseInt(formData.get("item_id"), 10),
                        new_quantity: parseInt(formData.get("quantity"), 10),
                    };
    
                    fetch("/update_machine_quantity", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(updatedQuantity),
                    })
                        .then(response => {
                            if (!response.ok) {
                                throw new Error("Error, cant update quantity.");
                            }
                            return response.json();
                        })
                        .then(() => {
                            alert("Quantity has been successfully updated");
                            fetchVendingMachineQuantities();
                        })
                        .catch(error => {
                            alert("Error, cant update quantity: " + error.message);
                        });
                }
            });
        });
    }
    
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

    fetchItemDetails();
    fetchVendingMachineQuantities();
    fetchExistingItems();
});
