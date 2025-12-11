
// ---- UI logic ----
const filterUsername = document.getElementById("filter-username");
const filterDifficulty = document.getElementById("filter-difficulty");
const filterMinResult = document.getElementById("filter-min-result");
const filterMaxResult = document.getElementById("filter-max-result");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const clearResultsBtn = document.getElementById("clear-results-btn");

const statsContainer = document.getElementById("stats-container");
const resultsBody = document.getElementById("results-body");
const emptyState = document.getElementById("empty-state");

const addDemoForm = document.getElementById("add-demo-form");
const demoUsername = document.getElementById("demo-username");
const demoResult = document.getElementById("demo-result");
const demoDifficulty = document.getElementById("demo-difficulty");

function getFilteredRecords() {
    const all = Record.loadResults();

    const usernameFilter = filterUsername.value.trim().toLowerCase();
    const difficultyFilter = filterDifficulty.value;
    const minResult = filterMinResult.value !== "" ? Number(filterMinResult.value) : null;
    const maxResult = filterMaxResult.value !== "" ? Number(filterMaxResult.value) : null;

    return all.filter(r => {
        if (usernameFilter && !r.username.toLowerCase().includes(usernameFilter)) {
            return false;
        }
        if (difficultyFilter && r.difficulty !== difficultyFilter) {
            return false;
        }

        const numResult = Number(r.result);
        if (!Number.isNaN(numResult)) {
            if (minResult !== null && numResult < minResult) return false;
            if (maxResult !== null && numResult > maxResult) return false;
        }

        return true;
    });
}

function renderStats(records) {
    statsContainer.innerHTML = "";

    const total = records.length;

    const numericResults = records
        .map(r => Number(r.result))
        .filter(v => !Number.isNaN(v));

    const sum = numericResults.reduce((a, b) => a + b, 0);
    const avg = numericResults.length ? sum / numericResults.length : 0;
    const best = numericResults.length ? Math.max(...numericResults) : 0;

    const byDifficulty = {};
    for (const r of records) {
        byDifficulty[r.difficulty] = (byDifficulty[r.difficulty] || 0) + 1;
    }

    function addStat(label, value) {
        const card = document.createElement("div");
        card.className = "stat-card";
        card.innerHTML = `
        <div class="stat-label">${label}</div>
        <div class="stat-value">${value}</div>
      `;
        statsContainer.appendChild(card);
    }

    addStat("Всего игр", total);
    addStat("Средний результат", numericResults.length ? avg.toFixed(2) : "—");
    addStat("Лучший результат", numericResults.length ? best : "—");
}

function renderTable(records) {
    resultsBody.innerHTML = "";
    if (!records.length) {
        emptyState.style.display = "block";
        return;
    }
    emptyState.style.display = "none";

    records.forEach((r, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${r.username}</td>
        <td>${r.result}</td>
        <td>${r.difficulty}</td>
      `;
        resultsBody.appendChild(tr);
    });
}

function renderAll() {
    const filtered = getFilteredRecords();
    renderStats(filtered);
    renderTable(filtered);
}

// Filter events
[filterUsername, filterDifficulty, filterMinResult, filterMaxResult]
    .forEach(el => el.addEventListener("input", renderAll));

resetFiltersBtn.addEventListener("click", () => {
    filterUsername.value = "";
    filterDifficulty.value = "";
    filterMinResult.value = "";
    filterMaxResult.value = "";
    renderAll();
});

clearResultsBtn.addEventListener("click", () => {
    if (!confirm("Удалить все результаты?")) return;
    Record.removeResults();
    renderAll();
});
// Initial render
renderAll();