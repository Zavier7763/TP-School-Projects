const CONTRACT_ADDRESS = "0x96E0de5e5Fb93cD95E50472805177b1CC5570c06";

const CONTRACT_ABI = [
    "function organiser() view returns (address)",
    "function withdrawalStartTime() view returns (uint256)",
    "function requestRandomPaymentId() returns (uint256)",
    "function randomIdRequestPending(address) view returns (bool)",
    "function randomIdReady(address) view returns (bool)",
    "function availableRandomId(address) view returns (uint256)",
    "function getStalls() view returns ((uint256 stallId,string stallName,string stallDescription,uint256 funds,address owner,bool fundWithdrawalApproved,bool withdrawn)[])",
    "function getPaymentRecord(uint256 _paymentId) view returns ((uint256 itemId,uint256 paymentId,uint256 stallId,address payer,uint256 quantityBought,uint256 totalPrice,uint256 totalPriceSgdCents,bool refunded))", "function getRequiredWei(uint256 _stallId,uint256 _itemId,uint256 _quantityBought) view returns (uint256)",
    "function getStallPaymentIds(uint256 _stallId) view returns (uint256[])",
    "function registerStall(string _stallName,string _stallDescription)",
    "function payStall(uint256 _stallId,uint256 _itemId,uint256 _quantityBought) payable",
    "function refundCustomerOrder(uint256 _paymentId)",
    "function allowFundWithdrawal(uint256 _stallId)",
    "function withdrawFunds(uint256 _stallId)",
    "function updateWithdrawalStartTime(uint256 _newWithdrawalStartTime)",

    "function getStallItems(uint256 _stallId) view returns ((uint256 itemId,uint256 stallId,string itemName,uint256 itemPriceSgdCents,uint256 itemQuantity,bool active)[])",
    "function addStallItem(uint256 _stallId,string _itemName,uint256 _itemPriceSgdCents,uint256 _itemQuantity)",
    "function editStallItem(uint256 _stallId,uint256 _itemId,string _itemName,uint256 _itemPriceSgdCents,uint256 _itemQuantity,bool _active)",
];

let provider;
let signer;
let contract;
let connectedAddress;
let organiserAddress;
let stalls = [];
let ownedStall = null;
let randomIdPollingTimer = null;

const generateRandomIdBtn =
    document.getElementById("generateRandomIdBtn");

const randomIdStatus =
    document.getElementById("randomIdStatus");

const randomIdValue =
    document.getElementById("randomIdValue");

const sectionIds = [
    "browseSection",
    "registerSection",
    "ownerSection",
    "organiserSection"
];

function byId(id) {
    return document.getElementById(id);
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function shortAddress(address) {
    if (!address) {
        return "-";
    }

    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function sgdFromCents(cents) {
    return `S$${(Number(cents) / 100).toFixed(2)}`;
}

function centsFromSgd(value) {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error(
            "Enter a valid SGD price above S$0.00."
        );
    }

    return BigInt(Math.round(amount * 100));
}

function readableError(error) {
    const message =
        error?.revert?.args?.[0] ||
        error?.reason ||
        error?.shortMessage ||
        error?.info?.error?.message ||
        error?.message ||
        "Transaction failed.";

    return String(message).replace(
        "execution reverted: ",
        ""
    );
}

function getErrorMessage(error) {
    return readableError(error);
}

function toDateTimeLocalValue(date) {
    const pad = (value) =>
        String(value).padStart(2, "0");

    return `${date.getFullYear()}-${pad(
        date.getMonth() + 1
    )}-${pad(date.getDate())}T${pad(
        date.getHours()
    )}:${pad(date.getMinutes())}`;
}

function showMessage(text, type = "info") {
    const box = byId("messageBox");

    box.textContent = text;
    box.className = `message ${type}`;
    box.hidden = false;

    clearTimeout(showMessage.timeout);

    showMessage.timeout = setTimeout(() => {
        box.hidden = true;
    }, 7000);
}

function showSection(sectionId) {
    sectionIds.forEach((id) => {
        byId(id).hidden = id !== sectionId;
    });

    document
        .querySelectorAll(".nav-btn")
        .forEach((button) => {
            button.classList.toggle(
                "active",
                button.dataset.section === sectionId
            );
        });
}

function ensureConnected() {
    if (!contract || !connectedAddress) {
        throw new Error("Connect MetaMask first.");
    }
}

async function runTransaction(
    button,
    waitingText,
    transactionFactory,
    successMessage
) {
    const oldText = button.textContent;

    button.disabled = true;

    try {
        button.textContent = "Confirm in MetaMask...";

        const transaction =
            await transactionFactory();

        button.textContent = waitingText;

        await transaction.wait();

        showMessage(successMessage, "success");

        await loadApplication();
    } catch (error) {
        console.error(error);

        showMessage(
            readableError(error),
            "error"
        );

        throw error;
    } finally {
        button.disabled = false;
        button.textContent = oldText;
    }
}

async function connectWallet() {
    if (typeof ethers === "undefined") {
        showMessage(
            "Ethers.js did not load. Check your internet connection and refresh.",
            "error"
        );

        return;
    }

    if (!window.ethereum) {
        showMessage(
            "MetaMask is not installed.",
            "error"
        );

        return;
    }

    if (!ethers.isAddress(CONTRACT_ADDRESS)) {
        showMessage(
            "Paste your deployed contract address into app.js first.",
            "error"
        );

        return;
    }

    const button = byId("connectBtn");

    button.disabled = true;
    button.textContent = "Connecting...";

    try {
        provider =
            new ethers.BrowserProvider(
                window.ethereum
            );

        await provider.send(
            "eth_requestAccounts",
            []
        );

        signer = await provider.getSigner();

        connectedAddress =
            await signer.getAddress();

        contract = new ethers.Contract(
            CONTRACT_ADDRESS,
            CONTRACT_ABI,
            signer
        );

        const network =
            await provider.getNetwork();

        byId("networkBadge").textContent =
            `Network ID: ${network.chainId.toString()}`;

        byId("walletLabel").textContent =
            shortAddress(connectedAddress);

        byId("connectBtn").hidden = true;
        byId("disconnectBtn").hidden = false;

        await loadApplication();

        await updateRandomIdStatus();

        showMessage(
            "Wallet connected.",
            "success"
        );
    } catch (error) {
        console.error(error);

        showMessage(
            readableError(error),
            "error"
        );
    } finally {
        button.disabled = false;
        button.textContent = "Connect Wallet";
    }
}

function disconnectWallet() {
    if (randomIdPollingTimer) {
        clearInterval(randomIdPollingTimer);
        randomIdPollingTimer = null;
    }

    provider = undefined;
    signer = undefined;
    contract = undefined;
    connectedAddress = undefined;
    organiserAddress = undefined;
    stalls = [];
    ownedStall = null;

    byId("networkBadge").textContent =
        "Network: not connected";

    byId("walletLabel").textContent =
        "Wallet not connected";

    byId("connectBtn").hidden = false;
    byId("disconnectBtn").hidden = true;

    byId("ownerNavBtn").hidden = true;
    byId("organiserNavBtn").hidden = true;

    byId("stallList").innerHTML = `
    <article class="card">
      <p>
        Connect your wallet to load stalls.
      </p>
    </article>
  `;

    byId("ownerItems").innerHTML = "";
    byId("ownerPayments").innerHTML = "";
    byId("currentWithdrawalTime").textContent =
        "Loading...";
    byId("withdrawalDateTime").value = "";
    byId("randomIdStatus").textContent =
        "Generate a Chainlink VRF payment ID before purchasing.";
    byId("randomIdValue").textContent =
        "Not generated";
    byId("generateRandomIdBtn").disabled = true;
    byId("generateRandomIdBtn").textContent =
        "Generate Payment ID";
    byId("organiserStalls").innerHTML = "";

    showSection("browseSection");

    showMessage(
        "Disconnected from this page. MetaMask site permission remains until removed in MetaMask.",
        "info"
    );
}

async function loadApplication() {
    ensureConnected();

    organiserAddress =
        await contract.organiser();

    stalls =
        await contract.getStalls();

    const currentAddress =
        connectedAddress.toLowerCase();

    ownedStall =
        stalls.find((stall) => {
            return (
                stall.owner.toLowerCase() ===
                currentAddress
            );
        }) || null;

    const isOrganiser =
        organiserAddress.toLowerCase() ===
        currentAddress;

    byId("ownerNavBtn").hidden =
        !ownedStall;

    byId("organiserNavBtn").hidden =
        !isOrganiser;

    await renderStalls();

    if (ownedStall) {
        await renderOwnerDashboard();
        await renderOwnerPayments();
    }

    if (isOrganiser) {
        await renderOrganiserDashboard();
    }
}

async function updateRandomIdStatus() {
    if (!contract || !connectedAddress) {
        randomIdStatus.textContent =
            "Connect your wallet first.";

        randomIdValue.textContent =
            "Not generated";

        generateRandomIdBtn.disabled = true;
        generateRandomIdBtn.textContent =
            "Generate Payment ID";
        return;
    }

    const [pending, ready, randomId] =
        await Promise.all([
            contract.randomIdRequestPending(
                connectedAddress
            ),
            contract.randomIdReady(
                connectedAddress
            ),
            contract.availableRandomId(
                connectedAddress
            )
        ]);

    if (ready) {
        randomIdStatus.textContent =
            "Payment ID ready. You may now purchase an item.";

        randomIdValue.textContent =
            randomId.toString();

        generateRandomIdBtn.disabled = true;
        generateRandomIdBtn.textContent =
            "Payment ID Ready";
        return;
    }

    if (pending) {
        randomIdStatus.textContent =
            "Chainlink VRF is generating your payment ID...";

        randomIdValue.textContent =
            "Pending";

        generateRandomIdBtn.disabled = true;
        generateRandomIdBtn.textContent =
            "Generating...";
        return;
    }

    randomIdStatus.textContent =
        "Generate a Chainlink VRF payment ID before purchasing.";

    randomIdValue.textContent =
        "Not generated";

    generateRandomIdBtn.disabled = false;
    generateRandomIdBtn.textContent =
        "Generate Payment ID";
}

function startRandomIdPolling() {
    if (randomIdPollingTimer) {
        clearInterval(randomIdPollingTimer);
    }

    randomIdPollingTimer = setInterval(
        async () => {
            try {
                await updateRandomIdStatus();

                const ready =
                    await contract.randomIdReady(
                        connectedAddress
                    );

                if (ready) {
                    clearInterval(
                        randomIdPollingTimer
                    );

                    randomIdPollingTimer = null;

                    showMessage(
                        "Your secure payment ID is ready.",
                        "success"
                    );

                    await renderStalls();
                }
            } catch (error) {
                console.error(
                    "VRF status check failed:",
                    error
                );
            }
        },
        5000
    );
}

async function requestRandomPaymentId() {
    try {
        ensureConnected();

        const ready =
            await contract.randomIdReady(
                connectedAddress
            );

        if (ready) {
            showMessage(
                "You already have an unused payment ID.",
                "info"
            );

            await updateRandomIdStatus();
            return;
        }

        const pending =
            await contract.randomIdRequestPending(
                connectedAddress
            );

        if (pending) {
            showMessage(
                "A payment ID request is already pending.",
                "info"
            );

            startRandomIdPolling();
            return;
        }

        showMessage(
            "Confirm the Chainlink VRF request in MetaMask.",
            "info"
        );

        const transaction =
            await contract.requestRandomPaymentId();

        await transaction.wait();

        showMessage(
            "Request submitted. Waiting for Chainlink VRF...",
            "info"
        );

        await updateRandomIdStatus();
        startRandomIdPolling();
    } catch (error) {
        console.error(error);

        showMessage(
            getErrorMessage(error),
            "error"
        );
    }
}

async function renderStalls() {
    const container = byId("stallList");

    container.innerHTML = "";

    if (stalls.length === 0) {
        container.innerHTML = `
      <article class="card">
        <p class="empty-state">
          No stalls have been registered yet.
        </p>
      </article>
    `;

        return;
    }

    for (const stall of stalls) {
        const items =
            await contract.getStallItems(
                stall.stallId
            );

        const card =
            document.createElement("article");

        card.className =
            "card stall-card";

        const itemHtml =
            items.length === 0
                ? `
          <p class="empty-state">
            No items added yet.
          </p>
        `
                : items
                    .map((item) => {
                        const canBuy =
                            item.active &&
                            Number(item.itemQuantity) > 0 &&
                            !stall.withdrawn;

                        return `
                <div class="item-card">
                  <h4>
                    ${escapeHtml(item.itemName)}
                  </h4>

                  <p>
                    <strong>Price:</strong>
                    ${sgdFromCents(
                            item.itemPriceSgdCents
                        )}
                  </p>

                  <p>
                    <strong>Stock:</strong>
                    ${item.itemQuantity.toString()}
                  </p>

                  <p>
                    <strong>Status:</strong>

                    <span class="${item.active
                                ? "status-active"
                                : "status-inactive"
                            }">
                      ${item.active
                                ? "Active"
                                : "Removed"
                            }
                    </span>
                  </p>

                  <div class="item-actions">
                    <input
                      id="qty-${stall.stallId}-${item.itemId}"
                      type="number"
                      min="1"
                      max="${item.itemQuantity.toString()}"
                      step="1"
                      value="1"
                      ${canBuy ? "" : "disabled"}
                    >

                    <button
                      class="btn btn-primary buy-btn"
                      data-stall-id="${stall.stallId.toString()}"
                      data-item-id="${item.itemId.toString()}"
                      ${canBuy ? "" : "disabled"}
                    >
                      Buy
                    </button>
                  </div>
                </div>
              `;
                    })
                    .join("");

        card.innerHTML = `
      <div>
        <h3>
          ${escapeHtml(stall.stallName)}
        </h3>

        <p>
          ${escapeHtml(
            stall.stallDescription
        )}
        </p>
      </div>

      <div class="stall-meta">
        <span>
          Stall ID:
          ${stall.stallId.toString()}
        </span>

        <span>
          Owner:
          ${shortAddress(stall.owner)}
        </span>

        <span>
          Funds:
          ${ethers.formatEther(
            stall.funds
        )} ETH
        </span>
      </div>

      <div class="item-list">
        ${itemHtml}
      </div>
    `;

        container.appendChild(card);
    }

    document
        .querySelectorAll(".buy-btn")
        .forEach((button) => {
            button.addEventListener(
                "click",
                handlePurchase
            );
        });
}

async function handlePurchase(event) {
    const button =
        event.currentTarget;

    const stallId =
        BigInt(button.dataset.stallId);

    const itemId =
        BigInt(button.dataset.itemId);

    const quantityInput =
        byId(
            `qty-${stallId.toString()}-${itemId.toString()}`
        );

    const quantity =
        BigInt(quantityInput.value);

    if (quantity <= 0n) {
        showMessage(
            "Quantity must be at least 1.",
            "error"
        );

        return;
    }

    try {
        ensureConnected();

        const randomIdReady =
            await contract.randomIdReady(
                connectedAddress
            );

        if (!randomIdReady) {
            showMessage(
                "Generate and wait for a secure payment ID before purchasing.",
                "error"
            );

            await updateRandomIdStatus();
            return;
        }

        const requiredWei =
            await contract.getRequiredWei(
                stallId,
                itemId,
                quantity
            );

        const ethAmount =
            ethers.formatEther(requiredWei);

        const confirmed =
            window.confirm(
                `This purchase requires approximately ${ethAmount} ETH. Continue?`
            );

        if (!confirmed) {
            return;
        }

        await runTransaction(
            button,
            "Waiting for payment...",
            () =>
                contract.payStall(
                    stallId,
                    itemId,
                    quantity,
                    {
                        value: requiredWei
                    }
                ),
            "Purchase successful."
        );

        await updateRandomIdStatus();
    } catch (error) {
        if (
            !String(
                error?.message || ""
            ).includes("user rejected")
        ) {
            console.error(error);
        }
    }
}

async function renderOwnerDashboard() {
    byId("ownerTitle").textContent =
        `My Stall: ${ownedStall.stallName}`;

    byId("ownerStallId").textContent =
        ownedStall.stallId.toString();

    byId("ownerFunds").textContent =
        `${ethers.formatEther(
            ownedStall.funds
        )} ETH`;

    let withdrawalStatus =
        "Not approved";

    if (ownedStall.withdrawn) {
        withdrawalStatus =
            "Already withdrawn";
    } else if (
        ownedStall.fundWithdrawalApproved
    ) {
        withdrawalStatus =
            "Approved";
    }

    byId(
        "ownerWithdrawalStatus"
    ).textContent = withdrawalStatus;

    byId("withdrawBtn").disabled =
        ownedStall.withdrawn ||
        ownedStall.funds === 0n;

    const items =
        await contract.getStallItems(
            ownedStall.stallId
        );

    const container =
        byId("ownerItems");

    if (items.length === 0) {
        container.innerHTML = `
      <p class="empty-state">
        No items have been added.
      </p>
    `;

        return;
    }

    container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          <th>Price (SGD)</th>
          <th>Quantity</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>
        ${items
            .map((item) => {
                return `
              <tr>
                <td>
                  ${item.itemId.toString()}
                </td>

                <td>
                  <input
                    class="inline-input"
                    id="edit-name-${item.itemId}"
                    value="${escapeHtml(
                    item.itemName
                )}"
                  >
                </td>

                <td>
                  <input
                    class="inline-input"
                    id="edit-price-${item.itemId}"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value="${(
                        Number(
                            item.itemPriceSgdCents
                        ) / 100
                    ).toFixed(2)}"
                  >
                </td>

                <td>
                  <input
                    class="inline-input"
                    id="edit-qty-${item.itemId}"
                    type="number"
                    min="0"
                    step="1"
                    value="${item.itemQuantity.toString()}"
                  >
                </td>

                <td>
                    <label>
                        <input
                        id="edit-active-${item.itemId}"
                        type="checkbox"
                        ${item.active ? "checked" : ""}
                        >
                        Active
                    </label>
                </td>

                <td>
                  <div class="table-actions">
                        <button
                            class="btn btn-secondary edit-item-btn"
                            data-item-id="${item.itemId.toString()}"
                            >
                        Save
                    </button>
                </div>
                </td>
              </tr>
            `;
            })
            .join("")}
      </tbody>
    </table>
  `;

    document
        .querySelectorAll(
            ".edit-item-btn"
        )
        .forEach((button) => {
            button.addEventListener(
                "click",
                handleEditItem
            );
        });

}

async function renderOwnerPayments() {
    const container = byId("ownerPayments");

    if (!ownedStall) {
        container.innerHTML = `
            <p class="empty-state">
                Your wallet does not own a stall.
            </p>
        `;
        return;
    }

    try {
        const paymentIds =
            await contract.getStallPaymentIds(
                ownedStall.stallId
            );

        if (paymentIds.length === 0) {
            container.innerHTML = `
                <p class="empty-state">
                    No payments have been made to this stall yet.
                </p>
            `;
            return;
        }

        const payments = await Promise.all(
            paymentIds.map((paymentId) =>
                contract.getPaymentRecord(paymentId)
            )
        );

        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Payment ID</th>
                        <th>Item ID</th>
                        <th>Customer</th>
                        <th>Quantity</th>
                        <th>Total (SGD)</th>
                        <th>Total (ETH)</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    ${payments
                .map((payment) => {
                    return `
                                <tr>
                                    <td>
                                        ${payment.paymentId.toString()}
                                    </td>

                                    <td>
                                        ${payment.itemId.toString()}
                                    </td>

                                    <td>
                                        ${shortAddress(payment.payer)}
                                    </td>

                                    <td>
                                        ${payment.quantityBought.toString()}
                                    </td>

                                    <td>
                                        ${sgdFromCents(
                        payment.totalPriceSgdCents
                    )}
                                    </td>

                                    <td>
                                        ${ethers.formatEther(
                        payment.totalPrice
                    )} ETH
                                    </td>

                                    <td>
                                        <span class="${payment.refunded
                            ? "status-inactive"
                            : "status-active"
                        }">
                                            ${payment.refunded
                            ? "Refunded"
                            : "Paid"
                        }
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            class="btn btn-danger payment-refund-btn"
                                            data-payment-id="${payment.paymentId.toString()}"
                                            ${payment.refunded ||
                            ownedStall.withdrawn
                            ? "disabled"
                            : ""
                        }
                                        >
                                            ${payment.refunded
                            ? "Refunded"
                            : "Refund"
                        }
                                        </button>
                                    </td>
                                </tr>
                            `;
                })
                .join("")}
                </tbody>
            </table>
        `;

        document
            .querySelectorAll(".payment-refund-btn")
            .forEach((button) => {
                button.addEventListener(
                    "click",
                    handlePaymentHistoryRefund
                );
            });
    } catch (error) {
        console.error(error);

        container.innerHTML = `
            <p class="empty-state">
                Unable to load payment history.
            </p>
        `;

        showMessage(
            readableError(error),
            "error"
        );
    }
}

async function handlePaymentHistoryRefund(event) {
    const button = event.currentTarget;

    const paymentId =
        BigInt(button.dataset.paymentId);

    const confirmed =
        window.confirm(
            `Refund payment ${paymentId.toString()}?`
        );

    if (!confirmed) {
        return;
    }

    try {
        await runTransaction(
            button,
            "Refunding...",
            () =>
                contract.refundCustomerOrder(
                    paymentId
                ),
            "Customer refunded successfully."
        );
    } catch (error) {
        console.error(error);
    }
}

async function renderOrganiserDashboard() {
    try {
        const timestamp =
            await contract.withdrawalStartTime();

        const date = new Date(
            Number(timestamp) * 1000
        );

        byId("currentWithdrawalTime").textContent =
            date.toLocaleString();

        byId("withdrawalDateTime").value =
            toDateTimeLocalValue(date);
    } catch (error) {
        console.error(error);
        byId("currentWithdrawalTime").textContent =
            "Unavailable";
        byId("withdrawalDateTime").value = "";
    }

    const container =
        byId("organiserStalls");

    container.innerHTML = "";

    if (stalls.length === 0) {
        container.innerHTML = `
      <article class="card">
        <p class="empty-state">
          No stalls have been registered.
        </p>
      </article>
    `;

        return;
    }

    stalls.forEach((stall) => {
        const card =
            document.createElement("article");

        card.className = "card";

        const disabled =
            stall.fundWithdrawalApproved ||
            stall.withdrawn;

        let buttonText =
            "Approve Withdrawal";

        if (stall.withdrawn) {
            buttonText =
                "Already Withdrawn";
        } else if (
            stall.fundWithdrawalApproved
        ) {
            buttonText =
                "Already Approved";
        }

        card.innerHTML = `
      <h3>
        ${escapeHtml(stall.stallName)}
      </h3>

      <p>
        ${escapeHtml(
            stall.stallDescription
        )}
      </p>

      <p>
        <strong>Stall ID:</strong>
        ${stall.stallId.toString()}
      </p>

      <p>
        <strong>Owner:</strong>
        ${shortAddress(stall.owner)}
      </p>

      <p>
        <strong>Funds:</strong>
        ${ethers.formatEther(
            stall.funds
        )} ETH
      </p>

      <button
        class="btn btn-primary approve-btn"
        data-stall-id="${stall.stallId.toString()}"
        ${disabled ? "disabled" : ""}
      >
        ${buttonText}
      </button>
    `;

        container.appendChild(card);
    });

    document
        .querySelectorAll(".approve-btn")
        .forEach((button) => {
            button.addEventListener(
                "click",
                handleApproveWithdrawal
            );
        });
}

async function handleRegisterStall(event) {
    event.preventDefault();

    const button =
        event.submitter;

    const stallName =
        byId("stallName").value.trim();

    const stallDescription =
        byId(
            "stallDescription"
        ).value.trim();

    if (
        !stallName ||
        !stallDescription
    ) {
        showMessage(
            "Enter both a stall name and description.",
            "error"
        );

        return;
    }

    try {
        ensureConnected();

        await runTransaction(
            button,
            "Registering...",
            () =>
                contract.registerStall(
                    stallName,
                    stallDescription
                ),
            "Stall registered successfully."
        );

        event.target.reset();

        showSection("browseSection");
    } catch (error) {
        console.error(error);
    }
}

async function handleAddItem(event) {
    event.preventDefault();

    if (!ownedStall) {
        showMessage(
            "Your wallet does not own a stall.",
            "error"
        );

        return;
    }

    const button =
        event.submitter;

    const itemName =
        byId("addItemName").value.trim();

    const quantity =
        BigInt(
            byId(
                "addItemQuantity"
            ).value
        );

    try {
        const priceCents =
            centsFromSgd(
                byId("addItemPrice").value
            );

        await runTransaction(
            button,
            "Adding item...",
            () =>
                contract.addStallItem(
                    ownedStall.stallId,
                    itemName,
                    priceCents,
                    quantity
                ),
            "Item added successfully."
        );

        event.target.reset();
    } catch (error) {
        showMessage(
            readableError(error),
            "error"
        );
    }
}

async function handleEditItem(event) {
    const button =
        event.currentTarget;

    const itemId =
        BigInt(
            button.dataset.itemId
        );

    try {
        const itemName =
            byId(
                `edit-name-${itemId}`
            ).value.trim();

        const priceCents =
            centsFromSgd(
                byId(
                    `edit-price-${itemId}`
                ).value
            );

        const quantity =
            BigInt(
                byId(
                    `edit-qty-${itemId}`
                ).value
            );

        const active =
            byId(`edit-active-${itemId}`).checked;

        await runTransaction(
            button,
            "Saving...",
            () =>
                contract.editStallItem(
                    ownedStall.stallId,
                    itemId,
                    itemName,
                    priceCents,
                    quantity,
                    active
                ),
            "Item updated successfully."
        );
    } catch (error) {
        showMessage(
            readableError(error),
            "error"
        );
    }
}

async function handleApproveWithdrawal(
    event
) {
    const button =
        event.currentTarget;

    const stallId =
        BigInt(
            button.dataset.stallId
        );

    try {
        await runTransaction(
            button,
            "Approving...",
            () =>
                contract.allowFundWithdrawal(
                    stallId
                ),
            "Withdrawal approved."
        );
    } catch (error) {
        console.error(error);
    }
}

async function handleWithdraw() {
    if (!ownedStall) {
        return;
    }

    const button =
        byId("withdrawBtn");

    try {
        await runTransaction(
            button,
            "Withdrawing...",
            () =>
                contract.withdrawFunds(
                    ownedStall.stallId
                ),
            "Funds withdrawn successfully."
        );
    } catch (error) {
        console.error(error);
    }
}

async function handleUpdateWithdrawalTime() {
    const button =
        byId("updateWithdrawalTimeBtn");

    const dateTimeValue =
        byId("withdrawalDateTime").value;

    if (!dateTimeValue) {
        showMessage(
            "Pick a valid date and time.",
            "error"
        );

        return;
    }

    const unixSeconds = Math.floor(
        new Date(dateTimeValue).getTime() /
        1000
    );

    if (
        !Number.isFinite(unixSeconds) ||
        unixSeconds <= 0
    ) {
        showMessage(
            "Invalid date/time value.",
            "error"
        );

        return;
    }

    try {
        await runTransaction(
            button,
            "Updating...",
            () =>
                contract.updateWithdrawalStartTime(
                    BigInt(unixSeconds)
                ),
            "Withdrawal start time updated."
        );
    } catch (error) {
        console.error(error);
    }
}

document
    .querySelectorAll(".nav-btn")
    .forEach((button) => {
        button.addEventListener(
            "click",
            () => {
                showSection(
                    button.dataset.section
                );
            }
        );
    });

byId("connectBtn").addEventListener(
    "click",
    connectWallet
);

byId("disconnectBtn").addEventListener(
    "click",
    disconnectWallet
);

byId("refreshBtn").addEventListener(
    "click",
    async () => {
        try {
            ensureConnected();

            await loadApplication();

            showMessage(
                "Data refreshed.",
                "success"
            );
        } catch (error) {
            showMessage(
                readableError(error),
                "error"
            );
        }
    }
);

byId("registerForm").addEventListener(
    "submit",
    handleRegisterStall
);

byId("addItemForm").addEventListener(
    "submit",
    handleAddItem
);

byId("withdrawBtn").addEventListener(
    "click",
    handleWithdraw
);

byId("updateWithdrawalTimeBtn").addEventListener(
    "click",
    handleUpdateWithdrawalTime
);

generateRandomIdBtn.addEventListener(
    "click",
    requestRandomPaymentId
);

if (window.ethereum) {
    window.ethereum.on(
        "accountsChanged",
        async (accounts) => {
            showSection("browseSection");

            if (randomIdPollingTimer) {
                clearInterval(randomIdPollingTimer);
                randomIdPollingTimer = null;
            }

            if (accounts.length === 0) {
                disconnectWallet();
                return;
            }

            await connectWallet();

            await updateRandomIdStatus();
        }
    );

    window.ethereum.on(
        "chainChanged",
        () => {
            window.location.reload();
        }
    );
}