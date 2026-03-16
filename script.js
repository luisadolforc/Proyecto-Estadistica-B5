const state = {
  level: "Todos",
  metric: "age",
  search: ""
};

const DATA = (window.PROJECT_DATA?.records || []).map(row => ({ ...row }));
const gradeOrder = ["NURSERY", "PREKINDER", "KINDER", "PREPA", "P1", "P2", "P3", "P4A", "P5", "P6", "B1A", "B2", "B3", "B4", "B5"];
const metricLabels = {
  age: "Edad promedio por grado",
  height_m: "Estatura promedio por grado",
  weight_lb: "Peso promedio por grado",
  shoe_size: "Talla de zapato promedio por grado"
};

const body = document.getElementById("dataBody");
const searchInput = document.getElementById("searchInput");
const heroTotal = document.getElementById("heroTotal");

function mean(values) {
  const valid = values.filter(v => typeof v === "number" && !Number.isNaN(v));
  if (!valid.length) return null;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

function formatValue(value, decimals = 1, suffix = "") {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  return `${value.toFixed(decimals)}${suffix}`;
}

function getFilteredData() {
  return DATA.filter(row => {
    const levelMatch = state.level === "Todos" ? true : row.level === state.level;
    const text = `${row.id} ${row.grade} ${row.level}`.toLowerCase();
    const searchMatch = text.includes(state.search.toLowerCase());
    return levelMatch && searchMatch;
  });
}

function groupByGrade(rows) {
  const grouped = {};
  rows.forEach(row => {
    if (!grouped[row.grade]) grouped[row.grade] = [];
    grouped[row.grade].push(row);
  });
  return grouped;
}

function renderStats(rows) {
  document.getElementById("totalCount").textContent = rows.length;
  document.getElementById("avgEdad").textContent = formatValue(mean(rows.map(r => r.age)), 1, " años");
  document.getElementById("avgEstatura").textContent = formatValue(mean(rows.map(r => r.height_m)), 2, " m");
  document.getElementById("avgPeso").textContent = formatValue(mean(rows.map(r => r.weight_lb)), 1, " lb");
  document.getElementById("avgTalla").textContent = formatValue(mean(rows.map(r => r.shoe_size)), 1, "");
}

function renderChart(rows) {
  const chart = document.getElementById("barChart");
  const title = document.getElementById("chartTitle");
  title.textContent = metricLabels[state.metric];
  chart.innerHTML = "";

  const grouped = groupByGrade(rows);
  const points = gradeOrder
    .filter(grade => grouped[grade] && grouped[grade].length)
    .map(grade => ({
      grade,
      value: mean(grouped[grade].map(r => r[state.metric]))
    }))
    .filter(item => item.value !== null);

  const max = Math.max(...points.map(p => p.value), 1);

  points.forEach(point => {
    const item = document.createElement("div");
    item.className = "bar-item";

    const value = document.createElement("div");
    value.className = "bar-value";
    value.textContent = state.metric === "height_m"
      ? point.value.toFixed(2)
      : point.value.toFixed(1);

    const bar = document.createElement("div");
    bar.className = "bar";
    if ((state.level === "Preschool" && ["NURSERY","PREKINDER","KINDER","PREPA"].includes(point.grade)) ||
        (state.level === "Primaria" && ["P1","P2","P3","P4A","P5","P6"].includes(point.grade)) ||
        (state.level === "Secundaria" && ["B1A","B2","B3","B4","B5"].includes(point.grade)) ||
        state.level === "Todos") {
      bar.classList.add("highlight");
    }
    bar.style.height = `${Math.max((point.value / max) * 240, 10)}px`;

    const label = document.createElement("div");
    label.className = "bar-label";
    label.textContent = point.grade;

    item.appendChild(value);
    item.appendChild(bar);
    item.appendChild(label);
    chart.appendChild(item);
  });
}

function renderGradeSummary(rows) {
  const target = document.getElementById("gradeSummary");
  target.innerHTML = "";
  const grouped = groupByGrade(rows);

  const grades = gradeOrder.filter(grade => grouped[grade] && grouped[grade].length);
  grades.forEach(grade => {
    const items = grouped[grade];
    const article = document.createElement("article");
    article.className = "grade-pill";
    article.innerHTML = `
      <h3>${grade}</h3>
      <p><strong>${items.length}</strong> registros</p>
      <p>Edad promedio: <strong>${formatValue(mean(items.map(r => r.age)), 1)}</strong></p>
      <p>Estatura promedio: <strong>${formatValue(mean(items.map(r => r.height_m)), 2, " m")}</strong></p>
      <p>Peso promedio: <strong>${formatValue(mean(items.map(r => r.weight_lb)), 1, " lb")}</strong></p>
    `;
    target.appendChild(article);
  });
}

function levelTag(level) {
  if (level === "Preschool") return '<span class="tag preschool">Preschool</span>';
  if (level === "Primaria") return '<span class="tag primaria">Primaria</span>';
  return '<span class="tag secundaria">Secundaria</span>';
}

function renderTable(rows) {
  body.innerHTML = "";
  rows.forEach(row => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${row.id}</td>
      <td>${levelTag(row.level)}</td>
      <td>${row.grade}</td>
      <td>${row.age ?? "-"}</td>
      <td>${row.height_m !== null ? row.height_m.toFixed(2) : "-"}</td>
      <td>${row.weight_lb !== null ? row.weight_lb.toFixed(1) : "-"}</td>
      <td>${row.shoe_size !== null ? row.shoe_size.toFixed(1) : "-"}</td>
    `;
    body.appendChild(tr);
  });

  document.getElementById("tableInfo").textContent = `Mostrando ${rows.length} registros`;
}

function update() {
  const rows = getFilteredData();
  renderStats(rows);
  renderChart(rows);
  renderGradeSummary(rows);
  renderTable(rows);
}

document.querySelectorAll(".level-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".level-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.level = btn.dataset.level;
    update();
  });
});

document.querySelectorAll(".metric-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".metric-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.metric = btn.dataset.metric;
    update();
  });
});

searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  update();
});

heroTotal.textContent = DATA.length;
update();
