// ---------- NAVEGACIÓN ENTRE LAS 3 VISTAS ----------
const tabButtons = document.querySelectorAll(".tab-btn");
const views = document.querySelectorAll(".view");

function switchView(viewName) {
  tabButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.view === viewName));
  views.forEach((sec) => sec.classList.toggle("active", sec.id === `view-${viewName}`));
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("btnCloseGoals").addEventListener("click", () => switchView("resumen"));

// ---------- VISTA 1: RESUMEN (SOLES / DÓLARES) ----------
const EXCHANGE_RATE_PEN_TO_USD = 3.75; // Tasa de ejemplo
let currentCurrency = "PEN";

const baseResumenPEN = {
  ingresos: 17036.88,
  gastosMes: 2655.23,
  dailyTotal: 2005.55,
  yearTotal: 2655.23,
  dailySeries: [8, 6, 5, 7, 14, 22, 10, 18, 62, 7, 4],
  months: [
    { label: "E", value: 0, state: "idle" },
    { label: "F", value: 0, state: "idle" },
    { label: "M", value: 0, state: "idle" },
    { label: "A", value: 0, state: "idle" },
    { label: "M", value: 22, state: "highlight-red" },
    { label: "J", value: 78, state: "highlight-green" },
    { label: "J", value: 0, state: "idle" },
    { label: "A", value: 0, state: "idle" },
    { label: "S", value: 0, state: "idle" },
    { label: "O", value: 0, state: "idle" },
    { label: "N", value: 0, state: "idle" },
    { label: "D", value: 0, state: "idle" }
  ]
};

function formatMoney(amountInPEN) {
  if (currentCurrency === "PEN") {
    return `S/ ${amountInPEN.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }
  const usd = amountInPEN / EXCHANGE_RATE_PEN_TO_USD;
  return `$ ${usd.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function renderResumen() {
  const balance = baseResumenPEN.ingresos - baseResumenPEN.gastosMes;
  document.getElementById("valIngresos").textContent = formatMoney(baseResumenPEN.ingresos);
  document.getElementById("valGastosMes").textContent = formatMoney(baseResumenPEN.gastosMes);
  document.getElementById("valBalance").textContent = formatMoney(balance);

  document.getElementById("titleDaily").textContent =
    currentCurrency === "PEN"
      ? "GASTOS DIARIOS — MES ACTUAL (SOLES)"
      : "GASTOS DIARIOS — MES ACTUAL (DÓLARES)";

  document.getElementById("dailyTotal").textContent = `Total mes · ${formatMoney(baseResumenPEN.dailyTotal)}`;
  document.getElementById("yearTotal").textContent = `Total año · ${formatMoney(baseResumenPEN.yearTotal)}`;

  const dailyContainer = document.getElementById("dailyBars");
  dailyContainer.innerHTML = baseResumenPEN.dailySeries
    .map(
      (pct) => `
      <div class="bar-col">
        <div class="bar-fill" style="height: ${pct}%;"></div>
      </div>`
    )
    .join("");

  const monthlyContainer = document.getElementById("monthlyBars");
  monthlyContainer.innerHTML = baseResumenPEN.months
    .map(
      (m) => `
      <div class="bar-col">
        <div class="bar-fill ${m.state}" style="height: ${m.value}%;"></div>
        <span class="bar-label">${m.label}</span>
      </div>`
    )
    .join("");
}

document.querySelectorAll(".seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCurrency = btn.dataset.currency;
    renderResumen();
  });
});

document.querySelectorAll(".card.collapsible .card-head").forEach((head) => {
  head.addEventListener("click", () => {
    head.closest(".card").classList.toggle("collapsed");
  });
});

document.getElementById("btnClarita").addEventListener("click", () => {
  alert("Clarita: Tu balance neto actual es " + document.getElementById("valBalance").textContent);
});

document.getElementById("btnExit").addEventListener("click", () => {
  alert("Sesión cerrada (demo)");
});

renderResumen();

// ---------- VISTA 2: METAS ----------
let goalsData = [
  {
    id: 1,
    priority: "alta",
    title: "Emergency Fund",
    saved: 7700,
    target: 14000,
    monthlyNeeded: 525,
    accent: "orange"
  },
  {
    id: 2,
    priority: "media",
    title: "Barcelona Trip",
    saved: 4125,
    target: 7500,
    monthlyNeeded: 338,
    accent: "purple"
  }
];

function renderGoalCard(goal) {
  const pct = Math.min(100, (goal.saved / goal.target) * 100);
  const remaining = Math.max(0, goal.target - goal.saved);
  const colorClass = goal.accent === "orange" ? "orange-txt" : "purple-txt";

  return `
    <article class="goal-card">
      <div class="goal-top">
        <h3>${goal.title}</h3>
        <span class="pill-program">Programar</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${goal.accent}" style="width: ${pct.toFixed(1)}%;"></div>
      </div>
      <div class="goal-amounts">
        <div>
          <small class="muted-label">Guardado</small><br />
          <strong class="${colorClass}">€${goal.saved}</strong>
        </div>
        <div style="text-align: right;">
          <small class="muted-label">Objetivo</small><br />
          <strong>€${goal.target}</strong>
        </div>
      </div>
      <div class="goal-submeta">
        <span>${pct.toFixed(1)}% Completo</span>
        <span>€${remaining} Restante</span>
      </div>
      <div class="alert-banner">
        ▲ Retrasado · necesita €${goal.monthlyNeeded}/mes
      </div>
    </article>
  `;
}

function renderGoals() {
  const totalSaved = goalsData.reduce((acc, g) => acc + g.saved, 0);
  const totalTarget = goalsData.reduce((acc, g) => acc + g.target, 0);
  const overallPct = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  document.getElementById("goalsCount").textContent = String(goalsData.length);
  document.getElementById("goalsSavedTotal").textContent = `€${totalSaved}`;
  document.getElementById("overallGoalBar").style.width = `${overallPct.toFixed(1)}%`;
  document.getElementById("overallGoalPct").textContent = `${overallPct.toFixed(1)}% Completo`;

  const highGoals = goalsData.filter((g) => g.priority === "alta");
  const medGoals = goalsData.filter((g) => g.priority !== "alta");

  const listEl = document.getElementById("goalsList");
  listEl.innerHTML = `
    <div class="priority-heading high">alta prioridad <span>${highGoals.length}</span></div>
    ${highGoals.map(renderGoalCard).join("")}
    <div class="priority-heading med">Prioridad media <span>${medGoals.length}</span></div>
    ${medGoals.map(renderGoalCard).join("")}
  `;
}

document.getElementById("btnAddGoal").addEventListener("click", () => {
  const title = prompt("Nombre del nuevo objetivo:");
  if (!title) return;
  const target = Number(prompt("Monto objetivo en €:", "2000")) || 2000;
  const saved = Number(prompt("Monto guardado en €:", "500")) || 0;
  goalsData.push({
    id: Date.now(),
    priority: "media",
    title: title.trim(),
    saved,
    target,
    monthlyNeeded: Math.max(50, Math.round((target - saved) / 6)),
    accent: "purple"
  });
  renderGoals();
});

renderGoals();

// ---------- VISTA 3: CUENTA FAMILIAR ----------
const familyBudget = {
  spent: 547,
  limit: 800,
  weeklySpendings: [
    { day: "Mon", amount: 155, highlight: false },
    { day: "Tue", amount: 270, highlight: false },
    { day: "Wed", amount: 205, highlight: false },
    { day: "Thu", amount: 290, highlight: false },
    { day: "Fri", amount: 95, highlight: false },
    { day: "Sat", amount: 305, highlight: false },
    { day: "Sun", amount: 263, highlight: true }
  ],
  receipts: [
    { store: "Auchan", date: "6 Aug 2024", items: 10, total: 160.23 },
    { store: "Auchan", date: "6 Aug 2024", items: 10, total: 160.23 },
    { store: "Auchan", date: "6 Aug 2024", items: 10, total: 160.23 },
    { store: "Auchan", date: "6 Aug 2024", items: 10, total: 160.23 }
  ]
};

let receiptFilter = "";

function renderFamily() {
  const left = Math.max(0, familyBudget.limit - familyBudget.spent);
  const pct = Math.min(100, (familyBudget.spent / familyBudget.limit) * 100);

  document.getElementById("budgetFraction").textContent = `${familyBudget.spent}$/${familyBudget.limit}$`;
  document.getElementById("budgetLeft").innerHTML = `$${left} <span>left</span>`;
  document.getElementById("budgetBar").style.width = `${pct.toFixed(1)}%`;

  const maxAxis = 320;
  const weekContainer = document.getElementById("weekSpendBars");
  weekContainer.innerHTML = familyBudget.weeklySpendings
    .map((d) => {
      const h = Math.min(100, (d.amount / maxAxis) * 100);
      return `
        <div class="week-col">
          ${d.highlight ? `<div class="week-tooltip">$${d.amount}</div>` : ""}
          <div class="week-bar ${d.highlight ? "active-day" : ""}" style="height: ${h.toFixed(1)}%;"></div>
          <span class="week-day">${d.day}</span>
        </div>
      `;
    })
    .join("");

  const filtered = familyBudget.receipts.filter((r) =>
    r.store.toLowerCase().includes(receiptFilter.toLowerCase())
  );

  document.getElementById("receiptsList").innerHTML = filtered
    .map(
      (r) => `
      <li class="receipt-item">
        <div class="receipt-left">
          <div class="receipt-icon">🧾</div>
          <div>
            <strong>${r.store}</strong>
            <small>${r.date}</small>
          </div>
        </div>
        <div class="receipt-right">
          <strong>$${r.total.toFixed(2)}</strong>
          <small>${r.items} items</small>
        </div>
      </li>
    `
    )
    .join("");
}

document.getElementById("btnSearchReceipt").addEventListener("click", () => {
  const q = prompt("Filtrar recibos por comercio (vacío para mostrar todos):", receiptFilter);
  if (q === null) return;
  receiptFilter = q.trim();
  renderFamily();
});

document.getElementById("btnAddReceipt").addEventListener("click", () => {
  const store = prompt("Comercio del recibo:", "Auchan");
  if (!store) return;
  const total = Number(prompt("Monto ($):", "45.00")) || 0;
  const items = Number(prompt("Cantidad de artículos:", "3")) || 1;
  familyBudget.receipts.unshift({
    store: store.trim(),
    date: "Hoy",
    items,
    total
  });
  familyBudget.spent += Math.round(total);
  renderFamily();
});

renderFamily();
