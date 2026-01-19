// --- CONFIGURATION: Dynamic Category Styles ---
const categoryConfig = {
    Housing: { icon: 'fa-house', color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
    Food: { icon: 'fa-burger', color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' },
    Transport: { icon: 'fa-car-side', color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
    Entertainment: { icon: 'fa-film', color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' },
    Shopping: { icon: 'fa-bag-shopping', color: 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400' },
    Health: { icon: 'fa-heart-pulse', color: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' },
    Other: { icon: 'fa-bolt', color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' }
};

// --- THEME MANAGEMENT (Dark Mode) ---
const html = document.documentElement;
const themeBtn = document.getElementById('theme-btn');

// 1. Load Theme on Startup
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    html.classList.add('dark');
    if (themeBtn) themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
} else {
    html.classList.remove('dark');
    if (themeBtn) themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
}

// 2. Toggle Function
function toggleTheme() {
    if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
        themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
        themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
}

// --- STATE MANAGEMENT ---
let state = {
    salary: 0,
    expenses: [],
    currency: 'INR',
    exchangeRate: 1 // Default 1 for INR
};

// --- DOM ELEMENTS ---
const elements = {
    salaryInput: document.getElementById('salary-input'),
    displaySalary: document.getElementById('display-salary'),
    displayExpenses: document.getElementById('display-expenses'),
    displayBalance: document.getElementById('display-balance'),
    expenseName: document.getElementById('expense-name'),
    expenseAmount: document.getElementById('expense-amount'),
    expenseCategory: document.getElementById('expense-category'),
    expenseList: document.getElementById('expense-list'),
    emptyState: document.getElementById('empty-state'),
    expenseCount: document.getElementById('expense-count'),
    lowBalanceAlert: document.getElementById('low-balance-alert'),
    chartCanvas: document.getElementById('expense-chart'),
    currencySelector: document.getElementById('currency-selector')
};

let chartInstance = null; // To store Chart.js instance

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    renderChart();
    updateUI();
});

// --- CORE FUNCTIONS ---

// 1. Update Salary
function updateSalary() {
    const val = parseFloat(elements.salaryInput.value);

    // Validation
    if (isNaN(val) || val < 0) return showToast("Please enter a valid positive salary!", "error");

    state.salary = val;
    elements.salaryInput.value = '';
    saveData();
    updateUI();
    showToast("Budget updated successfully!");
}

// 2. Add Expense
function addExpense() {
    const name = elements.expenseName.value.trim();
    const amount = parseFloat(elements.expenseAmount.value);
    const category = elements.expenseCategory.value;

    // Validation
    if (name === '' || isNaN(amount) || amount <= 0) {
        return showToast("Please enter a valid expense name and amount.", "error");
    }

    // Add to State
    const expense = {
        id: Date.now(),
        name,
        amount,
        category,
        date: new Date().toLocaleDateString()
    };

    state.expenses.push(expense);

    // Clear Inputs
    elements.expenseName.value = '';
    elements.expenseAmount.value = '';

    saveData();
    updateUI();
    showToast("Transaction added!");
}

// 3. Delete Expense
function deleteExpense(id) {
    state.expenses = state.expenses.filter(exp => exp.id !== id);
    saveData();
    updateUI();
    showToast("Transaction deleted.", "error");
}

// 4. Clear All
function clearAll() {
    if (confirm("Are you sure you want to delete all data?")) {
        state.salary = 0;
        state.expenses = [];
        saveData();
        updateUI();
        showToast("All data cleared.");
    }
}

// --- UI UPDATES ---
function updateUI() {
    // 1. Calculate Totals
    const totalExpenses = state.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const balance = state.salary - totalExpenses;

    // 2. Format Currency
    const format = (num) => {
        const converted = num * state.exchangeRate;
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: state.currency
        }).format(converted);
    };

    // 3. Update Text Content
    elements.displaySalary.textContent = format(state.salary);
    elements.displayExpenses.textContent = format(totalExpenses);
    elements.displayBalance.textContent = format(balance);
    elements.expenseCount.textContent = state.expenses.length;

    // 4. Render Expense List
    elements.expenseList.innerHTML = '';

    if (state.expenses.length === 0) {
        elements.emptyState.classList.remove('hidden');
    } else {
        elements.emptyState.classList.add('hidden');
        state.expenses.forEach(exp => {
            const li = document.createElement('li');

            // Get dynamic style based on category
            const style = categoryConfig[exp.category] || categoryConfig['Other'];

            li.className = "group flex justify-between items-center p-4 hover:bg-gray-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors border-b border-gray-50 dark:border-gray-800 last:border-0";

            li.innerHTML = `
                <div class="flex items-center gap-4">
                    <div class="w-10 h-10 rounded-full ${style.color} flex items-center justify-center text-sm shadow-sm">
                        <i class="fa-solid ${style.icon}"></i>
                    </div>
                    <div>
                        <p class="text-sm font-bold text-slate-800 dark:text-white">${exp.name}</p>
                        <p class="text-xs text-gray-500 dark:text-slate-500 font-medium">${exp.category} • ${exp.date}</p>
                    </div>
                </div>
                <div class="flex items-center gap-4">
                    <span class="font-bold text-slate-800 dark:text-slate-200 text-sm">${format(exp.amount)}</span>
                    
                    <button onclick="deleteExpense(${exp.id})" class="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all opacity-0 group-hover:opacity-100" title="Delete Expense">
                        <i class="fa-solid fa-trash text-xs"></i>
                    </button>
                </div>
            `;
            elements.expenseList.prepend(li);
        });
    }

    // 5. Budget Alert
    const threshold = state.salary * 0.1;
    if (state.salary > 0 && balance < threshold) {
        elements.lowBalanceAlert.classList.remove('hidden');
        elements.lowBalanceAlert.classList.add('flex');
    } else {
        elements.lowBalanceAlert.classList.add('hidden');
        elements.lowBalanceAlert.classList.remove('flex');
    }

    updateChart(balance, totalExpenses);
}

// --- DATA PERSISTENCE ---
function saveData() {
    localStorage.setItem('cashFlowData', JSON.stringify({
        salary: state.salary,
        expenses: state.expenses,
        currency: state.currency
    }));
}

function loadData() {
    const data = JSON.parse(localStorage.getItem('cashFlowData'));
    if (data) {
        state.salary = data.salary || 0;
        state.expenses = data.expenses || [];
        state.currency = data.currency || 'INR';
        elements.currencySelector.value = state.currency;
    }
}

// --- CHART.JS VISUALIZATION ---
function renderChart() {
    const ctx = elements.chartCanvas.getContext('2d');
    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Remaining Balance', 'Total Expenses'],
            datasets: [{
                data: [1, 0],
                backgroundColor: ['#10b981', '#ef4444'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            cutout: '75%',
            plugins: { legend: { display: false } }
        }
    });
}

function updateChart(balance, totalExpenses) {
    if (!chartInstance) return;
    const displayBalance = balance > 0 ? balance : 0;
    chartInstance.data.datasets[0].data = [displayBalance, totalExpenses];
    chartInstance.update();
}

// --- CURRENCY CONVERTER ---
elements.currencySelector.addEventListener('change', async (e) => {
    const newCurrency = e.target.value;

    if (newCurrency === 'INR') {
        state.exchangeRate = 1;
        state.currency = 'INR';
        updateUI();
        saveData();
        return;
    }

    try {
        showToast(`Converting to ${newCurrency}...`, 'info');
        const res = await fetch(`https://api.frankfurter.app/latest?from=INR&to=${newCurrency}`);
        const data = await res.json();

        if (data.rates && data.rates[newCurrency]) {
            state.exchangeRate = data.rates[newCurrency];
            state.currency = newCurrency;
            updateUI();
            saveData();
            showToast("Currency updated!");
        } else {
            throw new Error("Invalid Rate");
        }
    } catch (err) {
        showToast("Currency conversion failed!", "error");
        elements.currencySelector.value = state.currency;
    }
});

// --- PDF EXPORT ---
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235);
    doc.text("CashFlow Pro Report", 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

    const totalExp = state.expenses.reduce((a, b) => a + b.amount, 0);
    const balance = state.salary - totalExp;

    doc.autoTable({
        startY: 40,
        head: [['Total Budget', 'Total Expenses', 'Net Balance']],
        body: [[
            `${state.salary.toFixed(2)} ${state.currency}`,
            `${totalExp.toFixed(2)} ${state.currency}`,
            `${balance.toFixed(2)} ${state.currency}`
        ]],
        theme: 'grid',
        headStyles: { fillColor: [37, 99, 235] }
    });

    const tableRows = state.expenses.map(exp => [
        exp.date,
        exp.name,
        exp.category,
        `${exp.amount.toFixed(2)} ${state.currency}`
    ]);

    doc.text("Transaction History", 14, doc.lastAutoTable.finalY + 15);

    doc.autoTable({
        startY: doc.lastAutoTable.finalY + 20,
        head: [['Date', 'Description', 'Category', 'Amount']],
        body: tableRows,
        theme: 'striped',
        styles: { fontSize: 9 }
    });

    doc.save('CashFlow_Report.pdf');
}

// --- TOAST NOTIFICATIONS ---
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');

    // Colors
    const colors = type === 'error'
        ? 'bg-red-500 text-white shadow-red-500/30'
        : (type === 'info' ? 'bg-blue-500 text-white shadow-blue-500/30' : 'bg-emerald-500 text-white shadow-emerald-500/30');

    const icon = type === 'error' ? 'fa-circle-exclamation' : (type === 'info' ? 'fa-circle-info' : 'fa-circle-check');

    toast.className = `${colors} px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 transform transition-all duration-300 translate-x-10 opacity-0 min-w-[300px] backdrop-blur-md`;

    toast.innerHTML = `
        <i class="fa-solid ${icon}"></i>
        <span class="text-sm font-bold">${message}</span>
    `;

    container.appendChild(toast);

    // Animate In
    requestAnimationFrame(() => {
        toast.classList.remove('translate-x-10', 'opacity-0');
    });

    // Animate Out & Remove
    setTimeout(() => {
        toast.classList.add('translate-x-10', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}