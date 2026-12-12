const urlParams = new URLSearchParams(window.location.search);
const vendingMachineId = urlParams.get("vending_machine_id");

const vendingMachineTitle = document.getElementById("vending_machine_title");
const mainContent = document.getElementById("main_content");

function fetchVendingMachineDetails() {
    fetch(`/vending_machine_location/${vendingMachineId}`)
        .then((response) => {
            if (!response.ok) throw new Error("Error, cant fetch vending machine location");
            return response.json();
        })
        .then(([details]) => {
            vendingMachineTitle.textContent = `Vending machine - ${details.school}, Block ${details.block}, Floor ${details.floor}`;
        })
        .catch((error) => {
            console.error("Error, cant fetch vending machine details:", error);
            vendingMachineTitle.textContent = "Error, cant load vending machine location";
        });
}

function fetchVendingMachineItems() {
    fetch(`/vending_machine_items/${vendingMachineId}`)
        .then((response) => {
            if (!response.ok) throw new Error("Error, cant fetch vending machine items");
            return response.json();
        })
        .then((items) => {
            renderItems(items);
        })
        .catch((error) => {
            console.error("Error, cant fetch vending machine items:", error);
            mainContent.innerHTML = "<p>Error, cant fetch vending machine items</p>";
        });
}

function renderItems(items) {
    mainContent.innerHTML = "";

    if (items.length === 0) {
        mainContent.innerHTML = "<p>No items available in this vending machine.</p>";
        return;
    }

    items.forEach((item) => {
        const itemCard = document.createElement("div");
        itemCard.className = "item";

        itemCard.innerHTML = `
            <img src="/images/${item.item_image || 'placeholder.jpg'}" alt="${item.item_name}">
            <h3>${item.item_name}</h3>
            <p>Cost: $${item.item_cost}</p>
            <p>Availability: <span class="${item.availability === "Available" ? "available" : "out-of-stock"}">${item.availability}</span></p>
        `;

        mainContent.appendChild(itemCard);
    });
}

function initializePage() {
    if (!vendingMachineId) {
        vendingMachineTitle.textContent = "Error, invalid vending machine ID.";
        mainContent.innerHTML = "<p>Error, cant load items. Vending machine ID is either missing or invalid.</p>";
        return;
    }

    fetchVendingMachineDetails();
    fetchVendingMachineItems();
}

initializePage();
