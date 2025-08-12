let income = 0, expense = 0;
let transactions = [];
let selectedDate = new Date().toISOString().split('T')[0];
let calendarMonth = new Date().getMonth();
let calendarYear = new Date().getFullYear();
document.getElementById('date').value = selectedDate;

function updateUI() {
  document.getElementById('incomeAmount').innerText = `₹${income.toFixed(2)}`;
  document.getElementById('expenseAmount').innerText = `₹${expense.toFixed(2)}`;
  document.getElementById('balanceAmount').innerText = `₹${(income - expense).toFixed(2)}`;
}

function addEntry() {
  const date = document.getElementById('date').value;
  const amount = parseFloat(document.getElementById('amount').value);
  const type = document.getElementById('type').value;
  const category = document.getElementById('category').value;
  const subcategory = document.getElementById('subcategory').value || "None";
  const editIndex = parseInt(document.getElementById('editIndex').value);

  if (!date || !amount || amount <= 0) {
    alert("Enter valid date and amount.");
    return;
  }

  if (editIndex >= 0) {
    const old = transactions[editIndex];
    if (old.type === "income") income -= old.amount;
    else expense -= old.amount;

    transactions[editIndex] = { date, type, amount, category, subcategory };
    document.getElementById('addBtn').innerText = "Add Entry";
    document.getElementById('editIndex').value = -1;
  } else {
    transactions.push({ date, type, amount, category, subcategory });
  }

  if (type === "income") income += amount;
  else expense += amount;

  renderSummaryTable();
  renderCalendar();
  updateUI();

  document.getElementById('amount').value = amount;
  document.getElementById('type').value = type;
  updateCategoryOptions();
  document.getElementById('category').value = category;
  document.getElementById('subcategory').value = subcategory;
}

function renderSummaryTable() {
  const tbody = document.getElementById("summaryTableBody");
  tbody.innerHTML = '';

  transactions.forEach((t, i) => {
    if (t.date === selectedDate) {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${t.date}</td>
        <td class="${t.type === 'income' ? 'text-success' : 'text-danger'}">${t.type}</td>
        <td>₹${t.amount.toFixed(2)}</td>
        <td>${t.category}</td>
        <td>${t.subcategory}</td>
        <td>
          <button class="btn btn-sm btn-primary me-1" onclick="editEntry(${i})">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="removeEntry(${i})">Remove</button>
        </td>
      `;
      tbody.appendChild(row);
    }
  });
}

function editEntry(index) {
  const t = transactions[index];
  document.getElementById('amount').value = t.amount;
  document.getElementById('type').value = t.type;
  updateCategoryOptions();
  document.getElementById('category').value = t.category;
  document.getElementById('subcategory').value = t.subcategory;
  document.getElementById('date').value = t.date;
  document.getElementById('editIndex').value = index;
  document.getElementById('addBtn').innerText = "Update Entry";
}

function removeEntry(index) {
  const t = transactions[index];
  if (t.type === "income") income -= t.amount;
  else expense -= t.amount;

  transactions.splice(index, 1);
  renderSummaryTable();
  renderCalendar();
  updateUI();
}

function updateCategoryOptions() {
  const type = document.getElementById("type").value;
  const category = document.getElementById("category");
  category.innerHTML = "";
  const options = type === "income"
    ? ["Salary", "Freelancing", "Trading", "Business"]
    : ["Food", "Transport", "Shopping", "Rent", "Entertainment", "Utilities", "Savings","Other"];
  options.forEach(opt => {
    const option = document.createElement("option");
    option.value = opt;
    option.textContent = opt;
    category.appendChild(option);
  });
}

function renderCalendar() {
  const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const today = new Date().toISOString().split('T')[0];

  let calendarHTML = '<table class="table calendar"><thead><tr>';
  const weekdays = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  weekdays.forEach(day => calendarHTML += `<th>${day}</th>`);
  calendarHTML += '</tr></thead><tbody><tr>';

  let day = 1;
  for (let i = 0; i < 42; i++) {
    if (i < firstDay || day > daysInMonth) {
      calendarHTML += "<td></td>";
    } else {
      const m = String(calendarMonth + 1).padStart(2, '0');
      const d = String(day).padStart(2, '0');
      const dateVal = `${calendarYear}-${m}-${d}`;
      const isToday = dateVal === today ? "today" : "";
      const isSelected = dateVal === selectedDate ? "selected-date" : "";
      const dayTxns = transactions.filter(t => t.date === dateVal);
      let content = `<div>${day}</div>`;
      dayTxns.forEach(t => {
        const color = t.type === 'income' ? 'text-success' : 'text-danger';
        content += `<div class="${color}" style="font-size: 0.7rem;">${t.category}: ₹${t.amount}</div>`;
      });
      calendarHTML += `<td class="${isToday} ${isSelected}" data-date="${dateVal}" onclick="selectDate('${dateVal}')">${content}</td>`;
      day++;
    }
    if ((i + 1) % 7 === 0) calendarHTML += "</tr><tr>";
  }
  calendarHTML += "</tr></tbody></table>";
  document.getElementById('calendar').innerHTML = calendarHTML;
}

function selectDate(date) {
  selectedDate = date;
  document.getElementById('date').value = date;
  renderCalendar();
  renderSummaryTable();
}

function initMonthYearDropdowns() {
  const monthSelect = document.getElementById("monthSelect");
  const yearSelect = document.getElementById("yearSelect");

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  months.forEach((m, i) => {
    const opt = document.createElement("option");
    opt.value = i;
    opt.text = m;
    monthSelect.appendChild(opt);
  });

  for (let y = 2000; y <= 2100; y++) {
    const opt = document.createElement("option");
    opt.value = y;
    opt.text = y;
    yearSelect.appendChild(opt);
  }

  monthSelect.value = calendarMonth;
  yearSelect.value = calendarYear;

  monthSelect.addEventListener("change", () => {
    calendarMonth = parseInt(monthSelect.value);
    renderCalendar();
  });

  yearSelect.addEventListener("change", () => {
    calendarYear = parseInt(yearSelect.value);
    renderCalendar();
  });
}

document.getElementById("toggleMode").addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  document.body.classList.toggle("light-mode");
});

updateUI();
updateCategoryOptions();
initMonthYearDropdowns();
renderCalendar();
renderSummaryTable();
