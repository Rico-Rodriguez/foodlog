// Lazy Meal Prep food log app.
// Diary data lives in the foodlog API. Plan content is static (data.js).

"use strict";

// ---------- config and setup link ----------
const LS_API = "foodlog_api";
const LS_TOKEN = "foodlog_token";

(function readSetupLink() {
  if (location.hash && location.hash.length > 1) {
    const params = new URLSearchParams(location.hash.slice(1));
    const api = params.get("api");
    const token = params.get("token");
    if (api && token) {
      localStorage.setItem(LS_API, api.replace(/\/+$/, ""));
      localStorage.setItem(LS_TOKEN, token);
    }
    history.replaceState(null, "", location.pathname + location.search);
  }
})();

function getApi() { return (localStorage.getItem(LS_API) || "").replace(/\/+$/, ""); }
function getToken() { return localStorage.getItem(LS_TOKEN) || ""; }
function isConnected() { return Boolean(getApi() && getToken()); }

async function apiCall(method, path, body) {
  const resp = await fetch(getApi() + path, {
    method: method,
    headers: {
      "Authorization": "Bearer " + getToken(),
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!resp.ok) {
    let msg = "Request failed (" + resp.status + ")";
    try { const j = await resp.json(); if (j.error) msg = j.error; } catch (e) {}
    throw new Error(msg);
  }
  return resp.json();
}

// ---------- helpers ----------
function round1(x) { return Math.round(x * 10) / 10; }
function fmtNum(x) { return Number.isInteger(x) ? String(x) : String(round1(x)); }
function fmtInt(x) { return Math.round(x).toLocaleString("en-US"); }

function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}
function parseISODate(s) {
  const parts = s.split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}
function todayISO() { return toISODate(new Date()); }

function scaleFood(food, qty) {
  const factor = food.unit === "g" ? qty / 100 : qty;
  return {
    name: food.name,
    amountLabel: food.unit === "g" ? qty + " g" : qty + " " + food.unit + (qty === 1 ? "" : "s"),
    calories: Math.round(food.calories * factor),
    protein: round1(food.protein * factor),
    carbs: round1(food.carbs * factor),
    fat: round1(food.fat * factor)
  };
}

function findBuiltin(name) {
  return BUILTIN_FOODS.find(f => f.name === name);
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2400);
}

function showError(msg) {
  const el = document.getElementById("error-banner");
  if (!msg) { el.classList.add("hidden"); el.textContent = ""; return; }
  el.textContent = msg;
  el.classList.remove("hidden");
}

// ---------- tabs ----------
document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === btn));
    document.getElementById("tab-plan").classList.toggle("hidden", btn.dataset.tab !== "plan");
    document.getElementById("tab-log").classList.toggle("hidden", btn.dataset.tab !== "log");
    if (btn.dataset.tab === "log") loadDay();
  });
});

// ---------- plan sections ----------
document.querySelectorAll("#plan-nav .chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#plan-nav .chip").forEach(c => c.classList.toggle("active", c === chip));
    document.querySelectorAll(".plan-section").forEach(s => s.classList.add("hidden"));
    document.getElementById("section-" + chip.dataset.section).classList.remove("hidden");
  });
});

// week view
const weekDaysEl = document.getElementById("week-days");
WEEK_SAUCES.forEach((w, i) => {
  const b = document.createElement("button");
  b.className = "chip" + (i === 0 ? " active" : "");
  b.textContent = w.day.slice(0, 3);
  b.addEventListener("click", () => {
    weekDaysEl.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c === b));
    renderWeekDay(i);
  });
  weekDaysEl.appendChild(b);
});

function renderWeekDay(i) {
  const w = WEEK_SAUCES[i];
  const sauceLower = w.sauce.charAt(0).toLowerCase() + w.sauce.slice(1);
  document.getElementById("week-card").innerHTML =
    "<h3>" + w.day + " · " + w.sauce + "</h3>" +
    "<p class='muted'>" + w.note + "</p>" +
    "<ul class='items'>" +
    "<li><span>Meal 1 (~35 g): Kirkland Organic Greek Yogurt, plain nonfat 170 g, Kirkland Organic Blueberries, frozen 100 g, Nature's Path Pumpkin Seed + Flax Granola 40 g, 2 Kirkland Eggs, large</span></li>" +
    "<li><span>Meal 2 (~57 g): Cooked ground beef 93/7 (Costco tube) 180 g, cooked rice 200 g, frozen vegetables 150 g, " + sauceLower + " sauce 30 g</span></li>" +
    "<li><span>Meal 3 (~59 g): Cooked chicken breast 160 g, cooked rice 200 g, frozen vegetables 150 g, sauce 30 g</span></li>" +
    "<li><span>Shake (30 g): Any time.</span></li>" +
    "<li><span>Snack (~24 g): Kirkland Organic Greek Yogurt, plain nonfat 100 g, Nature's Path Pumpkin Seed + Flax Granola 60 g, Kirkland Organic Blueberries, frozen 100 g, Peanut butter 24 g. Day total ~2,560 cal, ~207 g protein.</span></li>" +
    "</ul>";
}
renderWeekDay(0);

// sauces
document.getElementById("sauce-list").innerHTML = SAUCES.map(s =>
  "<article class='card'><div class='meal-tag'>30 g · " + s.best + "</div>" +
  "<h3 style='margin:4px 0'>" + s.name + "</h3><p class='make'>" + s.text + "</p></article>"
).join("");

// shopping
document.getElementById("shopping-list").innerHTML = SHOPPING_ITEMS.map(i =>
  "<li><span>" + i.item + "</span><span class='amt'>" + i.qty + "</span></li>"
).join("");
document.getElementById("copy-shopping").addEventListener("click", async (ev) => {
  try {
    await navigator.clipboard.writeText(SHOPPING_TEXT);
    ev.target.textContent = "Copied";
    setTimeout(() => { ev.target.textContent = "Copy shopping list"; }, 2000);
  } catch (e) { toast("Copy failed on this device"); }
});

// chicken method toggle
const potBtn = document.getElementById("chicken-pot-btn");
const airBtn = document.getElementById("chicken-air-btn");
potBtn.addEventListener("click", () => {
  potBtn.classList.add("active"); airBtn.classList.remove("active");
  document.getElementById("chicken-pot").classList.remove("hidden");
  document.getElementById("chicken-air").classList.add("hidden");
});
airBtn.addEventListener("click", () => {
  airBtn.classList.add("active"); potBtn.classList.remove("active");
  document.getElementById("chicken-air").classList.remove("hidden");
  document.getElementById("chicken-pot").classList.add("hidden");
});

// ---------- diary state ----------
const MEAL_SECTIONS = [
  { key: "breakfast", title: "Breakfast" },
  { key: "lunch", title: "Lunch" },
  { key: "dinner", title: "Dinner" },
  { key: "snacks", title: "Snacks" }
];
let currentDate = todayISO();
let goals = { calories: 2600, protein: 190, carbs: 280, fat: 80 };
let customFoods = [];
let dayEntries = [];

async function loadDay() {
  document.getElementById("setup-banner").classList.toggle("hidden", isConnected());
  renderDateNav();
  if (!isConnected()) { renderWeekStrip({}); renderDay({ entries: [], totals: { calories: 0, protein: 0, carbs: 0, fat: 0 } }); return; }
  try {
    showError("");
    const [day, g, foods] = await Promise.all([
      apiCall("GET", "/api/day/" + currentDate),
      apiCall("GET", "/api/goals"),
      apiCall("GET", "/api/custom-foods")
    ]);
    goals = g;
    customFoods = foods.foods || [];
    dayEntries = day.entries || [];
    renderDay(day);
    loadWeekStrip();
  } catch (e) {
    showError("Could not load the diary: " + e.message);
  }
}

async function loadWeekStrip() {
  const d = parseISODate(currentDate);
  const monday = new Date(d);
  monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  try {
    const r = await apiCall("GET", "/api/range?from=" + toISODate(monday) + "&to=" + toISODate(sunday));
    renderWeekStrip(r.days || {}, monday);
  } catch (e) { /* strip is decorative, keep last render */ }
}

function renderWeekStrip(days, mondayOpt) {
  const strip = document.getElementById("week-strip");
  const d = parseISODate(currentDate);
  const monday = mondayOpt || (() => { const m = new Date(d); m.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return m; })();
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  strip.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    const iso = toISODate(day);
    const info = days[iso];
    const cell = document.createElement("button");
    cell.className = "week-day" + (iso === currentDate ? " selected" : "") + (iso === todayISO() ? " today" : "");
    cell.innerHTML = "<div class='dow'>" + names[i] + "</div><div class='dnum'>" + day.getDate() +
      "</div><div class='dkcal'>" + (info ? fmtInt(info.calories) : "") + "</div>";
    cell.addEventListener("click", () => { currentDate = iso; loadDay(); });
    strip.appendChild(cell);
  }
}

function renderDateNav() {
  const d = parseISODate(currentDate);
  const label = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  document.getElementById("date-title").textContent = (currentDate === todayISO() ? "Today · " : "") + label;
}

function renderDay(day) {
  const totals = day.totals || { calories: 0, protein: 0, carbs: 0, fat: 0 };
  const remaining = Math.round(goals.calories - totals.calories);
  const remEl = document.getElementById("remaining-num");
  remEl.textContent = fmtInt(Math.abs(remaining));
  remEl.classList.toggle("over", remaining < 0);
  document.querySelector(".remaining-label").textContent = remaining < 0 ? "calories over" : "calories left";
  document.getElementById("eaten-num").textContent = fmtInt(totals.calories);
  document.getElementById("goal-num").textContent = fmtInt(goals.calories);
  setMacro("protein", totals.protein, goals.protein);
  setMacro("carbs", totals.carbs, goals.carbs);
  setMacro("fat", totals.fat, goals.fat);

  const wrap = document.getElementById("meal-sections");
  wrap.innerHTML = "";
  MEAL_SECTIONS.forEach(sec => {
    const entries = dayEntries.filter(e => e.meal === sec.key);
    const secTotal = entries.reduce((s, e) => s + e.calories, 0);
    const div = document.createElement("div");
    div.className = "meal-section";
    let html = "<div class='meal-section-head'><h3>" + sec.title + "</h3>" +
      (entries.length ? "<span class='meal-total'>" + fmtInt(secTotal) + " cal</span>" : "") + "</div>";
    if (!entries.length) html += "<div class='empty-note'>No entries yet.</div>";
    div.innerHTML = html;
    entries.forEach(e => {
      const row = document.createElement("div");
      row.className = "entry";
      row.innerHTML = "<div><div class='ename'>" + escapeHtml(e.name) + "</div>" +
        "<div class='eamt'>" + escapeHtml(e.amountLabel) + "</div>" +
        "<div class='emacros'>P " + fmtNum(e.protein) + " · C " + fmtNum(e.carbs) + " · F " + fmtNum(e.fat) + "</div></div>" +
        "<div style='display:flex;align-items:center;gap:2px'><span class='ecal'>" + fmtInt(e.calories) + "</span>" +
        "<button class='edel' aria-label='Remove entry'>×</button></div>";
      row.querySelector(".edel").addEventListener("click", () => removeEntry(e.id));
      div.appendChild(row);
    });
    const addBtn = document.createElement("button");
    addBtn.className = "btn add-food-btn";
    addBtn.textContent = "+ Add food";
    addBtn.addEventListener("click", () => openPicker(sec.key));
    div.appendChild(addBtn);
    wrap.appendChild(div);
  });
}

function setMacro(key, eaten, goal) {
  document.getElementById(key + "-txt").textContent = fmtNum(eaten) + " / " + fmtNum(goal) + " g";
  const pct = goal > 0 ? Math.min(100, (eaten / goal) * 100) : 0;
  document.getElementById(key + "-bar").style.width = pct + "%";
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function removeEntry(id) {
  try {
    await apiCall("DELETE", "/api/entries/" + id);
    loadDay();
  } catch (e) { showError("Could not remove the entry: " + e.message); }
}

async function addEntries(meal, items) {
  const entries = items.map(it => ({ meal: meal, name: it.name, amountLabel: it.amountLabel, calories: it.calories, protein: it.protein, carbs: it.carbs, fat: it.fat }));
  await apiCall("POST", "/api/entries", { date: currentDate, entries: entries });
}

// date nav
document.getElementById("prev-day").addEventListener("click", () => {
  const d = parseISODate(currentDate); d.setDate(d.getDate() - 1); currentDate = toISODate(d); loadDay();
});
document.getElementById("next-day").addEventListener("click", () => {
  const d = parseISODate(currentDate); d.setDate(d.getDate() + 1); currentDate = toISODate(d); loadDay();
});
document.getElementById("go-today").addEventListener("click", () => { currentDate = todayISO(); loadDay(); });

// goals edit
document.getElementById("edit-goals-btn").addEventListener("click", () => {
  const form = document.getElementById("goals-form");
  form.classList.toggle("hidden");
  document.getElementById("goal-calories").value = goals.calories;
  document.getElementById("goal-protein").value = goals.protein;
  document.getElementById("goal-carbs").value = goals.carbs;
  document.getElementById("goal-fat").value = goals.fat;
});
document.getElementById("goals-form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const body = {
    calories: Number(document.getElementById("goal-calories").value) || 0,
    protein: Number(document.getElementById("goal-protein").value) || 0,
    carbs: Number(document.getElementById("goal-carbs").value) || 0,
    fat: Number(document.getElementById("goal-fat").value) || 0
  };
  try {
    goals = await apiCall("PUT", "/api/goals", body);
    document.getElementById("goals-form").classList.add("hidden");
    toast("Goals saved");
    loadDay();
  } catch (e) { showError("Could not save goals: " + e.message); }
});

// clear day
document.getElementById("clear-day").addEventListener("click", async () => {
  if (!dayEntries.length) { toast("This day is already empty"); return; }
  if (!confirm("Remove all entries for this day?")) return;
  try {
    await apiCall("DELETE", "/api/day/" + currentDate);
    toast("Day cleared");
    loadDay();
  } catch (e) { showError("Could not clear the day: " + e.message); }
});

// one-tap plan logging
const onetapGrid = document.getElementById("onetap-grid");
PLAN_MEALS.forEach(pm => {
  const b = document.createElement("button");
  b.className = "btn";
  b.textContent = pm.label;
  b.addEventListener("click", async () => {
    if (!isConnected()) { toast("Connect the app first with your setup link"); return; }
    const items = pm.items.map(it => scaleFood(findBuiltin(it.food), it.qty));
    try {
      await addEntries(pm.meal, items);
      toast(pm.label.replace("Log ", "Logged: "));
      loadDay();
    } catch (e) { showError("Could not log: " + e.message); }
  });
  onetapGrid.appendChild(b);
});
document.getElementById("log-full-day").addEventListener("click", async () => {
  if (!isConnected()) { toast("Connect the app first with your setup link"); return; }
  try {
    for (const pm of PLAN_MEALS) {
      const items = pm.items.map(it => scaleFood(findBuiltin(it.food), it.qty));
      await addEntries(pm.meal, items);
    }
    toast("Full plan day logged");
    loadDay();
  } catch (e) { showError("Could not log the full day: " + e.message); }
});

// connection settings
document.getElementById("cfg-api").value = getApi();
document.getElementById("cfg-token").value = getToken();
document.getElementById("cfg-save").addEventListener("click", () => {
  localStorage.setItem(LS_API, document.getElementById("cfg-api").value.trim().replace(/\/+$/, ""));
  localStorage.setItem(LS_TOKEN, document.getElementById("cfg-token").value.trim());
  document.getElementById("cfg-status").textContent = "Saved.";
  loadDay();
});

// ---------- food picker ----------
let pickerMeal = "breakfast";
let selectedFood = null;

function openPicker(meal) {
  pickerMeal = meal;
  selectedFood = null;
  document.getElementById("editor").classList.add("hidden");
  document.getElementById("food-search").value = "";
  setPickerMeal(meal);
  switchPTab("search");
  renderSearchResults("");
  renderCustomList();
  document.getElementById("picker").classList.remove("hidden");
}
function closePicker() { document.getElementById("picker").classList.add("hidden"); }
document.getElementById("picker-close").addEventListener("click", closePicker);
document.getElementById("picker").addEventListener("click", (ev) => { if (ev.target.id === "picker") closePicker(); });

function setPickerMeal(meal) {
  pickerMeal = meal;
  document.querySelectorAll("#picker-meals .chip").forEach(c => c.classList.toggle("active", c.dataset.meal === meal));
}
document.querySelectorAll("#picker-meals .chip").forEach(c => {
  c.addEventListener("click", () => setPickerMeal(c.dataset.meal));
});

function switchPTab(tab) {
  document.querySelectorAll(".picker-tabs .chip").forEach(c => c.classList.toggle("active", c.dataset.ptab === tab));
  ["search", "frequent", "barcode"].forEach(t => {
    document.getElementById("ptab-" + t).classList.toggle("hidden", t !== tab);
  });
  if (tab === "frequent") loadFrequent();
}
document.querySelectorAll(".picker-tabs .chip").forEach(c => {
  c.addEventListener("click", () => switchPTab(c.dataset.ptab));
});

function foodRow(food, tag) {
  const scaled = scaleFood(food, food.defaultQty);
  const b = document.createElement("button");
  b.className = "result-item";
  b.innerHTML = "<div><div class='rname'>" + escapeHtml(food.name) + "</div>" +
    "<div class='rsub'>" + escapeHtml(scaled.amountLabel) + " · P " + fmtNum(scaled.protein) + " · C " + fmtNum(scaled.carbs) + " · F " + fmtNum(scaled.fat) + "</div>" +
    (tag ? "<div class='rtag'>" + tag + "</div>" : "") + "</div>" +
    "<span class='rcal'>" + fmtInt(scaled.calories) + " cal</span>";
  b.addEventListener("click", () => selectFood(food));
  return b;
}

function allLocalFoods() {
  const customs = customFoods.map(f => ({ name: f.name, unit: f.unit, defaultQty: f.defaultQty, calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat, tag: "Custom", customId: f.id }));
  const builtins = BUILTIN_FOODS.map(f => ({ ...f, tag: "Built-in" }));
  return customs.concat(builtins);
}

function renderSearchResults(query, onlineFoods) {
  const wrap = document.getElementById("search-results");
  wrap.innerHTML = "";
  const q = (query || "").trim().toLowerCase();
  const local = allLocalFoods().filter(f => !q || f.name.toLowerCase().includes(q));
  local.slice(0, 30).forEach(f => wrap.appendChild(foodRow(f, f.tag)));
  (onlineFoods || []).forEach(f => wrap.appendChild(foodRow(f, "Online")));
  if (!local.length && !(onlineFoods || []).length) {
    wrap.innerHTML = "<div class='empty-note'>No matches. Type at least 3 letters to search online too.</div>";
  }
}

let searchTimer = null;
document.getElementById("food-search").addEventListener("input", (ev) => {
  const q = ev.target.value;
  renderSearchResults(q);
  clearTimeout(searchTimer);
  const status = document.getElementById("online-status");
  if (q.trim().length >= 3) {
    status.textContent = "Searching online…";
    searchTimer = setTimeout(() => searchOnline(q), 500);
  } else {
    status.textContent = "";
  }
});

async function searchOnline(q) {
  const status = document.getElementById("online-status");
  try {
    const url = "https://world.openfoodfacts.org/cgi/search.pl?search_terms=" + encodeURIComponent(q) +
      "&search_simple=1&action=process&json=1&page_size=12&fields=product_name,brands,nutriments";
    const resp = await fetch(url);
    const data = await resp.json();
    const foods = (data.products || []).filter(p => p.product_name && p.nutriments).map(p => offToFood(p)).filter(Boolean);
    status.textContent = foods.length ? "Online results from Open Food Facts:" : "No online results.";
    renderSearchResults(q, foods);
  } catch (e) {
    status.textContent = "Online search is unavailable right now.";
  }
}

function offToFood(p) {
  const n = p.nutriments || {};
  let kcal = n["energy-kcal_100g"];
  if (kcal === undefined && n["energy_100g"] !== undefined) kcal = n["energy_100g"] / 4.184;
  if (kcal === undefined) return null;
  const brand = p.brands ? " (" + String(p.brands).split(",")[0] + ")" : "";
  return {
    name: p.product_name + brand,
    unit: "g",
    defaultQty: 100,
    calories: round1(kcal),
    protein: round1(n.proteins_100g || 0),
    carbs: round1(n.carbohydrates_100g || 0),
    fat: round1(n.fat_100g || 0)
  };
}

async function loadFrequent() {
  const wrap = document.getElementById("frequent-list");
  wrap.innerHTML = "<div class='empty-note'>Loading…</div>";
  if (!isConnected()) { wrap.innerHTML = "<div class='empty-note'>Connect the app to see frequent foods.</div>"; return; }
  try {
    const r = await apiCall("GET", "/api/frequent");
    wrap.innerHTML = "";
    if (!r.foods.length) { wrap.innerHTML = "<div class='empty-note'>Nothing logged yet. Frequent foods show up after you log a few days.</div>"; return; }
    r.foods.forEach(f => {
      const b = document.createElement("button");
      b.className = "result-item";
      b.innerHTML = "<div><div class='rname'>" + escapeHtml(f.name) + "</div>" +
        "<div class='rsub'>" + escapeHtml(f.amountLabel) + " · logged " + f.count + "x · tap to log again</div></div>" +
        "<span class='rcal'>" + fmtInt(f.calories) + " cal</span>";
      b.addEventListener("click", async () => {
        try {
          await addEntries(pickerMeal, [f]);
          toast("Logged " + f.name);
          closePicker();
          loadDay();
        } catch (e) { showError("Could not log: " + e.message); }
      });
      wrap.appendChild(b);
    });
  } catch (e) {
    wrap.innerHTML = "<div class='empty-note'>Could not load frequent foods.</div>";
  }
}

document.getElementById("barcode-lookup").addEventListener("click", async () => {
  const code = document.getElementById("barcode-input").value.trim();
  const status = document.getElementById("barcode-status");
  const wrap = document.getElementById("barcode-result");
  wrap.innerHTML = "";
  if (!code) { status.textContent = "Type a barcode number first."; return; }
  status.textContent = "Looking up…";
  try {
    const resp = await fetch("https://world.openfoodfacts.org/api/v2/product/" + encodeURIComponent(code) + ".json?fields=product_name,brands,nutriments");
    const data = await resp.json();
    if (data.status === 1 && data.product) {
      const food = offToFood(data.product);
      if (food) {
        status.textContent = "Found:";
        wrap.appendChild(foodRow(food, "Barcode"));
      } else {
        status.textContent = "That product has no nutrition data.";
      }
    } else {
      status.textContent = "No product found for that barcode.";
    }
  } catch (e) {
    status.textContent = "Barcode lookup is unavailable right now.";
  }
});

function selectFood(food) {
  selectedFood = food;
  const ed = document.getElementById("editor");
  ed.classList.remove("hidden");
  document.getElementById("editor-name").textContent = food.name;
  document.getElementById("editor-qty").value = food.defaultQty;
  document.getElementById("editor-unit").textContent = food.unit === "g" ? "grams" : "x " + food.unit;
  updateEditor();
  ed.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function updateEditor() {
  if (!selectedFood) return;
  const qty = Number(document.getElementById("editor-qty").value) || 0;
  const s = scaleFood(selectedFood, qty);
  document.getElementById("editor-nutrition").textContent =
    fmtInt(s.calories) + " cal · Protein " + fmtNum(s.protein) + " g · Carbs " + fmtNum(s.carbs) + " g · Fat " + fmtNum(s.fat) + " g";
}
document.getElementById("editor-qty").addEventListener("input", updateEditor);

document.getElementById("editor-add").addEventListener("click", async () => {
  if (!selectedFood) return;
  if (!isConnected()) { toast("Connect the app first with your setup link"); return; }
  const qty = Number(document.getElementById("editor-qty").value) || 0;
  if (qty <= 0) { toast("Enter an amount first"); return; }
  const entry = scaleFood(selectedFood, qty);
  try {
    await addEntries(pickerMeal, [entry]);
    toast("Logged " + entry.name);
    closePicker();
    loadDay();
  } catch (e) { showError("Could not log: " + e.message); }
});

// custom foods
function renderCustomList() {
  const wrap = document.getElementById("custom-list");
  if (!wrap) return;
  wrap.innerHTML = "";
  if (!customFoods.length) {
    wrap.innerHTML = "<div class='empty-note'>No custom foods yet.</div>";
    return;
  }
  customFoods.forEach(f => {
    const row = document.createElement("div");
    row.className = "custom-row";
    row.innerHTML = "<span>" + escapeHtml(f.name) + "</span>";
    const del = document.createElement("button");
    del.className = "btn";
    del.textContent = "Delete";
    del.addEventListener("click", async () => {
      if (!confirm("Delete this custom food?")) return;
      try {
        await apiCall("DELETE", "/api/custom-foods/" + f.id);
        customFoods = customFoods.filter(x => x.id !== f.id);
        renderCustomList();
        renderSearchResults(document.getElementById("food-search").value);
        toast("Custom food deleted");
      } catch (e) { showError("Could not delete: " + e.message); }
    });
    row.appendChild(del);
    wrap.appendChild(row);
  });
}

document.getElementById("custom-form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  if (!isConnected()) { toast("Connect the app first with your setup link"); return; }
  const body = {
    name: document.getElementById("cf-name").value.trim(),
    unit: document.getElementById("cf-unit").value,
    defaultQty: Number(document.getElementById("cf-qty").value) || 100,
    calories: Number(document.getElementById("cf-cal").value) || 0,
    protein: Number(document.getElementById("cf-p").value) || 0,
    carbs: Number(document.getElementById("cf-c").value) || 0,
    fat: Number(document.getElementById("cf-f").value) || 0
  };
  if (!body.name) return;
  try {
    const r = await apiCall("POST", "/api/custom-foods", body);
    customFoods.push(r.food);
    ev.target.reset();
    document.getElementById("cf-qty").value = 100;
    renderCustomList();
    renderSearchResults(document.getElementById("food-search").value);
    toast("Custom food saved");
  } catch (e) { showError("Could not save the custom food: " + e.message); }
});

// first load (diary refreshes when the Food Log tab is opened too)
loadDay();
