let inventory = JSON.parse(localStorage.getItem("inventory")) || [];
let editId = null;

const addItemBtn = document.getElementById("add-item-btn");
const nameInput = document.getElementById("item-name");
const qtyInput = document.getElementById("item-qty");
const categoryInput = document.getElementById("item-category");
const expiryInput = document.getElementById("item-expiry");
const inventoryGrid = document.getElementById("inventory-grid");
const shoppingListDiv = document.getElementById("shopping-list");
const searchInput = document.getElementById("search-input");

// ----------- Helper Functions -----------
function isExpired(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(dateString);
    expiry.setHours(0, 0, 0, 0);
    console.log(`Checking expiry for ${dateString}: today=${today.toISOString().split('T')[0]}, expiry=${expiry.toISOString().split('T')[0]}, expired=${expiry <= today}`);
    return expiry <= today;
}

function isLowStock(qtyString) {
    const num = parseFloat(qtyString);
    if (!isNaN(num) && num <= 1) {
        return true;
    }
    return false;
}

// ----------- Navigation -----------
function showPage(id) {
    console.log(`Navigating to page: ${id}`);
    const section = document.getElementById(id);
    if (!section) {
        console.error(`Section not found for ID: ${id}`);
        return;
    }
    document.querySelectorAll("section").forEach(sec => sec.classList.remove("active"));
    section.classList.add("active");
    if (id === "inventory") renderInventory();
    if (id === "shopping") renderShoppingList();
}

// ----------- Save & Render -----------
function saveInventory() {
    localStorage.setItem("inventory", JSON.stringify(inventory));
}

function renderInventory(sortBy = null) {
    inventoryGrid.innerHTML = "";
    let filtered = inventory.filter(item =>
        item.name.toLowerCase().includes(searchInput.value.toLowerCase()) ||
        item.category.toLowerCase().includes(searchInput.value.toLowerCase())
    );

    if (sortBy === 'expiry') filtered.sort((a, b) => new Date(a.expiry) - new Date(b.expiry));
    if (sortBy === 'quantity') filtered.sort((a, b) => parseFloat(a.quantity) - parseFloat(b.quantity));

    filtered.forEach(item => {
        const card = document.createElement("div");
        card.classList.add("card");
        setTimeout(() => card.classList.add("show"), 50);

        if (editId === item.id && isExpired(item.expiry)) {
            expiryInput.classList.add("expired-input");
        }

        let icon = "🛒";
        switch (item.category) {
            case "Dairy": icon = "🥛"; break;
            case "Vegetables": icon = "🥦"; break;
            case "Fruits": icon = "🍎"; break;
            case "Grains": icon = "🌾"; break;
            case "Other": icon = "📦"; break;
        }

        if (isLowStock(item.quantity)) card.classList.add("low-stock");
        if (isExpired(item.expiry)) card.classList.add("expired");

        card.innerHTML = `
            <h3>${icon} ${item.name}</h3>
            <p>Quantity: ${item.quantity}</p>
            <p>Category: ${item.category}</p>
            <p>Expiry: ${item.expiry}</p>
            <div class="actions">
                <button class="btn-edit" onclick="editItem(${item.id})">Edit</button>
                <button class="btn-delete" onclick="deleteItem(${item.id}, this)">Delete</button>
            </div>
        `;
        inventoryGrid.appendChild(card);
    });
}

// Delete with fade-out
function deleteItem(id, btn) {
    const card = btn.closest(".card");
    card.style.opacity = 0;
    setTimeout(() => {
        inventory = inventory.filter(i => i.id !== id);
        saveInventory();
        renderInventory();
    }, 300);
}

// Shopping List
function renderShoppingList() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const listItems = inventory.filter(item => isLowStock(item.quantity) || isExpired(item.expiry));

    if (listItems.length === 0) {
        shoppingListDiv.innerHTML = "<p>All items are stocked and fresh!</p>";
        return;
    }

    shoppingListDiv.innerHTML = "<ul>" + listItems.map(item =>
        `<li>${item.name} (${item.quantity}) - ${item.category} - Expires: ${item.expiry}</li>`
    ).join('') + "</ul>";
}

// Add / Edit Item
function addItem() {
    const name = nameInput.value.trim();
    const qty = qtyInput.value.trim();
    const category = categoryInput.value;
    const expiry = expiryInput.value;

    expiryInput.classList.remove("expired-input");

    if (!name || !qty || !expiry) {
        alert("Please fill all fields!");
        return;
    }

    if (editId !== null) {
        const item = inventory.find(i => i.id === editId);
        item.name = name;
        item.quantity = qty;
        item.category = category;
        item.expiry = expiry;
        editId = null;
    } else {
        const id = inventory.length ? inventory[inventory.length - 1].id + 1 : 1;
        inventory.push({ id, name, quantity: qty, category, expiry });
    }

    nameInput.value = "";
    qtyInput.value = "";
    categoryInput.value = "Dairy";
    expiryInput.value = "";

    saveInventory();
    renderInventory();
    showPage("inventory");
}

// Edit item
function editItem(id) {
    const item = inventory.find(i => i.id === id);
    nameInput.value = item.name;
    qtyInput.value = item.quantity;
    categoryInput.value = item.category;
    expiryInput.value = item.expiry;
    editId = id;

    if (isExpired(item.expiry)) {
        expiryInput.classList.add("expired-input");
    } else {
        expiryInput.classList.remove("expired-input");
    }
    showPage("add");
}

// Sort inventory
function sortInventory(criteria) {
    renderInventory(criteria);
}

addItemBtn.addEventListener("click", addItem);
renderInventory();