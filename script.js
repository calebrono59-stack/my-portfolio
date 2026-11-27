// ---------- HELPERS ----------
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function loadTransactions() {
    try {
        const data = JSON.parse(localStorage.getItem("transactions"));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Could not read saved transactions:", error);
        return [];
    }
}

// ---------- LOAD + CLEAN SAVED DATA ----------
let transactions = loadTransactions().map(function (item) {
    return {
        ...item,
        id: item.id || generateId(),
        amount: Number(item.amount) || 0,
        date: item.date || new Date().toISOString()
    };
});

localStorage.setItem("transactions", JSON.stringify(transactions));

const form = document.getElementById("transactionForm");
const submitButton = form.querySelector("button");

let editingId = null;

function resetEditMode() {
    editingId = null;
    submitButton.textContent = "Add Transaction";
}

// ---------- ADD OR UPDATE ----------
form.addEventListener("submit", function (event) {
    event.preventDefault();

    const description = document.getElementById("description").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    const existing = editingId !== null
        ? transactions.find(item => item.id === editingId)
        : null;

    if (existing) {
        existing.description = description;
        existing.amount = amount;
        existing.type = type;
    } else {
        transactions.unshift({
            id: generateId(),
            description: description,
            amount: amount,
            type: type,
            date: new Date().toISOString()
        });
    }

    resetEditMode();
    saveTransactions();
    form.reset();
});

// ---------- SAVE ----------
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
    updateDashboard();
}

// ---------- EDIT ----------
function editTransaction(id) {
    const transaction = transactions.find(item => item.id === id);
    if (!transaction) return;

    document.getElementById("description").value = transaction.description;
    document.getElementById("amount").value = transaction.amount;
    document.getElementById("type").value = transaction.type;

    editingId = id;
    submitButton.textContent = "Update Transaction";

    form.scrollIntoView({ behavior: "smooth" });
}

// ---------- DELETE ----------
function deleteTransaction(id) {
    if (!confirm("Are you sure you want to delete this transaction?")) return;

    transactions = transactions.filter(item => item.id !== id);

    if (editingId === id) {
        resetEditMode();
        form.reset();
    }

    saveTransactions();
}

// ---------- DASHBOARD ----------
function formatKsh(value) {
    return "KSh " + value.toLocaleString("en-KE");
}

function updateDashboard() {
    let income = 0;
    let expense = 0;

    transactions.forEach(function (item) {
        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }
    });

    document.getElementById("balance").textContent = formatKsh(income - expense);
    document.getElementById("income").textContent = formatKsh(income);
    document.getElementById("expense").textContent = formatKsh(expense);

    const list = document.getElementById("transactionList");
    list.innerHTML = "";

    if (transactions.length === 0) {
        list.textContent = "No transactions yet.";
        return;
    }

    transactions.forEach(function (item) {
        const row = document.createElement("div");
        row.className = "transaction";

        const details = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = item.description;

        const meta = document.createElement("p");
        meta.textContent = item.type + " | " +
            new Date(item.date).toLocaleDateString("en-KE");

        details.append(title, meta);

        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.alignItems = "center";
        actions.style.gap = "10px";

        const value = document.createElement("strong");
        value.className = item.type;
        value.textContent = (item.type === "income" ? "+" : "-") +
            " " + formatKsh(item.amount);

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editTransaction(item.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteTransaction(item.id));

        actions.append(value, editButton, deleteButton);
        row.append(details, actions);
        list.appendChild(row);
    });
}

// ---------- START ----------
updateDashboard();