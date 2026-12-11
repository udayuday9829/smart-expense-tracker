
// Get HTML elements
const expenseForm = document.getElementById("expenseForm");
const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");
const expenseCategory = document.getElementById("expenseCategory");
const expenseDate = document.getElementById("expenseDate");

const expenseList = document.getElementById("expenseList");
const totalAmount = document.getElementById("totalAmount");
const totalCount = document.getElementById("totalCount");
const categorySummary = document.getElementById("categorySummary");

// Set today's date
expenseDate.value = new Date().toISOString().split("T")[0];

// Load saved expenses
let expenses = JSON.parse(localStorage.getItem("myExpenses")) || [];

// Format amount in Indian Rupees
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);
}

// Save expenses in Local Storage
function saveExpenses() {
    localStorage.setItem("myExpenses", JSON.stringify(expenses));
}

// Add new expense
expenseForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = expenseName.value.trim();
    const amount = Number(expenseAmount.value);
    const category = expenseCategory.value;
    const date = expenseDate.value;

    if (!name || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert("Please enter valid expense details.");
        return;
    }

    const expense = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        name: name,
        amount: amount,
        category: category,
        date: date
    };

    expenses.push(expense);

    saveExpenses();
    displayExpenses();

    expenseForm.reset();
    expenseDate.value = new Date().toISOString().split("T")[0];
});

// Display expenses
function displayExpenses() {

    expenseList.replaceChildren();

    if (expenses.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No expenses added yet.";
        expenseList.appendChild(emptyMessage);
    }

    let total = 0;

    expenses.forEach(function(expense) {

        total += expense.amount;

        const item = document.createElement("div");
        item.className = "expense-item";

        const info = document.createElement("div");
        info.className = "expense-info";

        const name = document.createElement("h3");
        name.textContent = expense.name;

        const details = document.createElement("p");
        details.textContent =
            expense.category + " • " + expense.date;

        info.append(name, details);

        const right = document.createElement("div");
        right.className = "expense-right";

        const amount = document.createElement("div");
        amount.className = "expense-amount";
        amount.textContent = formatCurrency(expense.amount);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteExpense(expense.id);
        });

        right.append(amount, deleteButton);
        item.append(info, right);

        expenseList.appendChild(item);
    });

    // Update total amount and count
    totalAmount.textContent = formatCurrency(total);
    totalCount.textContent = expenses.length;

    displayCategories();
}

// Delete expense
function deleteExpense(id) {

    expenses = expenses.filter(function(expense) {
        return expense.id !== id;
    });

    saveExpenses();
    displayExpenses();
}

// Category-wise spending
function displayCategories() {

    categorySummary.replaceChildren();

    const categories = {};

    expenses.forEach(function(expense) {
        categories[expense.category] =
            (categories[expense.category] || 0) + expense.amount;
    });

    const total = expenses.reduce(function(sum, expense) {
        return sum + expense.amount;
    }, 0);

    if (Object.keys(categories).length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "Your category summary will appear here.";
        categorySummary.appendChild(message);
        return;
    }

    Object.entries(categories).forEach(function([category, amount]) {

        const percentage = total > 0
            ? (amount / total) * 100
            : 0;

        const row = document.createElement("div");
        row.className = "category-row";

        const details = document.createElement("div");
        details.className = "category-details";

        const categoryName = document.createElement("span");
        categoryName.textContent = category;

        const categoryAmount = document.createElement("span");
        categoryAmount.textContent =
            formatCurrency(amount) + " (" + percentage.toFixed(1) + "%)";

        details.append(categoryName, categoryAmount);

        const progress = document.createElement("div");
        progress.className = "progress-bg";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = percentage + "%";

        progress.appendChild(fill);
        row.append(details, progress);

        categorySummary.appendChild(row);
    });
}

// Initial display
displayExpenses();
