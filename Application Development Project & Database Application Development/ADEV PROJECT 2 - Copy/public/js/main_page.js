const vendingMachinesContainer = document.getElementById("vending_machines_container");
const lowStockItemsContainer = document.getElementById("low_stock_items");
const blockFilterDropdown = document.getElementById("block_filter");

function fetchVendingMachines() {
    fetch("/vending_machine")
        .then((response) => {
            if (!response.ok) throw new Error("Error, cant fetch vending machines");
            return response.json();
        })
        .then((vendingMachines) => {
            renderVendingMachines(vendingMachines);
        })
        .catch((error) => {
            console.error("Error, cant fetch vending machines:", error);
            vendingMachinesContainer.innerHTML = "<p>Error, cant load vending machines. Please try again later.</p>";
        });
}

function fetchLowStockItems() {
    fetch("/low_stock")
        .then((response) => {
            if (!response.ok) throw new Error("Error, cant fetch low stock items");
            return response.json();
        })
        .then((data) => {
            if (data.message) {
                lowStockItemsContainer.innerHTML = "Error, no items in low stock";
            } else {
                renderLowStockItems(data);
            }
        })
        .catch((error) => {
            console.error("Error, cant fetch low stock items:", error);
            lowStockItemsContainer.innerHTML = "";
        });
}


function fetchBlockOptions() {
    fetch("/display_block_options")
        .then((response) => {
            if (!response.ok) throw new Error("Error, cant fetch block options");
            return response.json();
        })
        .then((blocks) => {
            renderBlockOptions(blocks);
        })
        .catch((error) => {
            console.error("Error, cant fetch block options:", error);
        });
}

function fetchVendingMachinesByBlock(block) {
    fetch(`/vending_machines_by_block/${block}`)
        .then((response) => {
            if (!response.ok) throw new Error(`Error, cant fetch vending machine for block ${block}`);
            return response.json();
        })
        .then((vendingMachines) => {
            renderVendingMachines(vendingMachines);
        })
        .catch((error) => {
            console.error(`Error, cant fetch vending machines for block ${block}:`, error);
            vendingMachinesContainer.innerHTML = `<p>Error, cant load vending machines for block ${block}. Please try again later.</p>`;
        });
}

function renderVendingMachines(vendingMachines) {
    vendingMachinesContainer.innerHTML = "";

    if (vendingMachines.length === 0) {
        vendingMachinesContainer.innerHTML = "<p>No vending machines found</p>";
        return;
    }

    vendingMachines.forEach((vending_machine) => {
        const vendingMachineCard = document.createElement("div");
        vendingMachineCard.className = "vending_machine_card";

        vendingMachineCard.innerHTML = `
            <h3>${vending_machine.school}, Block ${vending_machine.block}, Floor ${vending_machine.floor}</h3>
            <hr>
            <p class="status"><strong>Status:</strong> <span class="${vending_machine.status_name}">${vending_machine.status_name}</span></p>
            <p class="vendor"><strong>Vendor:</strong> ${vending_machine.vendor_name}</p>
            <hr>
            <p class="payment_methods"><strong>Payment Methods:</strong> ${vending_machine.payment_methods}</p>
            <a href="display_page.html?vending_machine_id=${vending_machine.vending_machine_id}" class="view_items_button">View Items</a>
        `;

        vendingMachinesContainer.appendChild(vendingMachineCard);
    });
}

function renderLowStockItems(lowStockItems) {
    lowStockItemsContainer.innerHTML = "";

    if (lowStockItems.length === 0) {
        lowStockItemsContainer.innerHTML = "<p>No low stock items found</p>";
        return;
    }

    lowStockItems.forEach((item) => {
        const itemElement = document.createElement("li");
        itemElement.textContent = `${item.item_name}`;
        lowStockItemsContainer.appendChild(itemElement);
    });
}

function renderBlockOptions(blocks) {
    blockFilterDropdown.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "All Blocks";
    blockFilterDropdown.appendChild(defaultOption);

    blocks.forEach((block) => {
        const option = document.createElement("option");
        option.value = block.block;
        option.textContent = `Block ${block.block}`;
        blockFilterDropdown.appendChild(option);
    });
}

blockFilterDropdown.addEventListener("change", (event) => {
    const selectedBlock = event.target.value;
    if (selectedBlock) {
        fetchVendingMachinesByBlock(selectedBlock);
    } else {
        fetchVendingMachines();
    }
});

function initializePage() {
    fetchVendingMachines();
    fetchLowStockItems();
    fetchBlockOptions();
}

initializePage();
