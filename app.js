const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const seedState = {
  month: 0,
  year: 2026,
  selectedWeek: 5,
  selectedDay: 1,
  dailyGoal: 10,
  dailyHabits: [
    { name: "Wake up at 6:30 am", goal: 21, checks: Array(31).fill(false) },
    { name: "Make the bed", goal: 20, checks: Array(31).fill(false) },
    { name: "Do morning haircare routine", goal: 31, checks: Array(31).fill(false) },
    { name: "Create one tshirt design", goal: 31, checks: Array(31).fill(false) },
    { name: "Do exercise 15 minutes", goal: 31, checks: Array(31).fill(false) },
    { name: "Check sales of the store", goal: 31, checks: Array(31).fill(false) },
    { name: "Drink 8 glasses of water", goal: 31, checks: Array(31).fill(false) },
    { name: "Limit social media use to 2 hours", goal: 31, checks: Array(31).fill(false) },
    { name: "Read 2 pages of a book", goal: 31, checks: Array(31).fill(false) },
    { name: "Write in journal", goal: 31, checks: Array(31).fill(false) },
  ],
  weeklyHabits: {
    1: [
      { name: "Plan meals for the next week", done: true },
      { name: "Go to the grocery", done: false },
      { name: "Create weekly to-do list", done: true },
      { name: "Prepare outfits", done: false },
    ],
    2: [
      { name: "Plan meals for the next week", done: false },
      { name: "Go to the grocery", done: false },
      { name: "Create weekly to-do list", done: false },
      { name: "Prepare outfits", done: false },
    ],
    3: [
      { name: "Plan meals for the next week", done: false },
      { name: "Go to the grocery", done: false },
      { name: "Create weekly to-do list", done: false },
      { name: "Prepare outfits", done: false },
    ],
    4: [
      { name: "Plan meals for the next week", done: false },
      { name: "Go to the grocery", done: false },
      { name: "Create weekly to-do list", done: false },
      { name: "Prepare outfits", done: false },
    ],
    5: [
      { name: "Plan meals for the next week", done: false },
      { name: "Go to the grocery", done: false },
      { name: "Create weekly to-do list", done: false },
      { name: "Prepare outfits", done: false },
    ],
  },
  monthlyHabits: [
    { name: "Plan for the month ahead", done: true },
    { name: "Evaluate goals", done: false },
    { name: "Clear out mail", done: false },
    { name: "Do a general house cleaning", done: false },
  ],
};

const storageKey = "momentum-habit-studio-state";
let state = loadState();

const $ = (selector) => document.querySelector(selector);
const habitTable = $("#habitTable");
const dailyBars = $("#dailyBars");
const leaderboardList = $("#leaderboardList");
const weeklyTasks = $("#weeklyTasks");
const monthlyTasks = $("#monthlyTasks");
const mobileHabitList = $("#mobileHabitList");

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (stored?.dailyHabits) return normalizeState(stored);
  } catch {
    localStorage.removeItem(storageKey);
  }
  return normalizeState(structuredClone(seedState));
}

function normalizeState(raw) {
  const days = daysInMonth(raw.year, raw.month);
  raw.dailyHabits = (raw.dailyHabits || []).map((habit) => ({
    name: habit.name || "Untitled habit",
    goal: Number(habit.goal || days),
    checks: Array.from({ length: days }, (_, index) => (
      isFutureDate(index + 1, raw.month, raw.year) ? false : Boolean(habit.checks?.[index])
    )),
  }));
  raw.weeklyHabits = normalizeWeeklyHabits(raw.weeklyHabits);
  raw.monthlyHabits ||= [];
  raw.dailyGoal = Number(raw.dailyGoal || Math.max(1, raw.dailyHabits.length));
  raw.selectedWeek = Number(raw.selectedWeek || 1);
  raw.selectedDay = Math.min(Number(raw.selectedDay || 1), days);
  while (raw.selectedDay > 1 && isFutureDate(raw.selectedDay, raw.month, raw.year)) {
    raw.selectedDay -= 1;
  }
  return raw;
}

function normalizeWeeklyHabits(value) {
  const fallback = seedState.weeklyHabits;
  if (Array.isArray(value)) {
    return {
      1: value,
      2: structuredClone(fallback[2]),
      3: structuredClone(fallback[3]),
      4: structuredClone(fallback[4]),
      5: structuredClone(fallback[5]),
    };
  }
  const weeks = {};
  for (let week = 1; week <= 5; week += 1) {
    weeks[week] = Array.isArray(value?.[week])
      ? value[week]
      : structuredClone(fallback[week]);
  }
  return weeks;
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function dayLabel(day) {
  return new Date(state.year, state.month, day).toLocaleDateString(undefined, {
    weekday: "short",
  }).slice(0, 1);
}

function todayParts() {
  const now = new Date();
  return {
    day: now.getDate(),
    month: now.getMonth(),
    year: now.getFullYear(),
  };
}

function isFutureDate(day, month = state.month, year = state.year) {
  const today = todayParts();
  const target = new Date(year, month, day).setHours(0, 0, 0, 0);
  const current = new Date(today.year, today.month, today.day).setHours(0, 0, 0, 0);
  return target > current;
}

function isToday(day) {
  const today = todayParts();
  return day === today.day && state.month === today.month && state.year === today.year;
}

function completedForHabit(habit) {
  return habit.checks.filter(Boolean).length;
}

function totalAvailable() {
  return state.dailyHabits.reduce((sum, habit) => sum + Math.min(habit.goal, habit.checks.length), 0);
}

function totalCompleted() {
  return state.dailyHabits.reduce((sum, habit) => sum + Math.min(completedForHabit(habit), habit.goal), 0);
}

function dayCompleted(dayIndex) {
  return state.dailyHabits.filter((habit) => habit.checks[dayIndex]).length;
}

function dayStats() {
  const days = daysInMonth(state.year, state.month);
  const values = Array.from({ length: days }, (_, index) => ({
    day: index + 1,
    done: dayCompleted(index),
    locked: isFutureDate(index + 1),
  }));
  const active = values.filter((item) => item.done > 0).length;
  const locked = values.filter((item) => item.locked).length;
  const best = values
    .filter((item) => !item.locked)
    .sort((a, b) => b.done - a.done || a.day - b.day)[0];
  return { values, active, locked, best };
}

function percent(value, base) {
  return base ? Math.round((value / base) * 100) : 0;
}

function percentLabel(value, base) {
  if (!base) return "0%";
  const raw = (value / base) * 100;
  if (raw > 0 && raw < 1) return `${raw.toFixed(1)}%`;
  return `${Math.round(raw)}%`;
}

function setupControls() {
  const monthSelect = $("#monthSelect");
  monthSelect.innerHTML = monthNames
    .map((name, index) => `<option value="${index}">${name}</option>`)
    .join("");
  monthSelect.value = state.month;
  $("#yearInput").value = state.year;
  $("#dailyGoalInput").value = state.dailyGoal;
  $("#weekSelect").innerHTML = [1, 2, 3, 4, 5]
    .map((week) => `<option value="${week}">Week ${week}</option>`)
    .join("");
  $("#weekSelect").value = state.selectedWeek;
  enhanceSelect(monthSelect);
  enhanceSelect($("#weekSelect"));
}

function enhanceSelect(select) {
  const shell = select.closest(".select-shell");
  if (!shell) return;
  shell.querySelector(".custom-select")?.remove();
  const control = document.createElement("div");
  control.className = "custom-select";
  const selected = select.options[select.selectedIndex]?.textContent || "";
  control.innerHTML = `
    <button type="button" class="custom-select-trigger" aria-haspopup="listbox" aria-expanded="false">
      <span>${escapeHtml(selected)}</span>
      <i></i>
    </button>
    <div class="custom-select-menu" role="listbox">
      ${Array.from(select.options).map((option) => `
        <button type="button" role="option" data-value="${escapeAttr(option.value)}" class="${option.selected ? "selected" : ""}">
          ${escapeHtml(option.textContent)}
        </button>
      `).join("")}
    </div>
  `;
  shell.append(control);
}

function render() {
  state = normalizeState(state);
  setupControls();
  renderMetrics();
  renderBars();
  renderTable();
  renderMobileHabits();
  renderLeaderboard();
  renderTasks("weekly");
  renderTasks("monthly");
  saveState();
}

function renderMobileHabits() {
  const days = daysInMonth(state.year, state.month);
  mobileHabitList.innerHTML = state.dailyHabits.map((habit, habitIndex) => {
    const done = completedForHabit(habit);
    const score = percent(Math.min(done, habit.goal), habit.goal);
    const chips = Array.from({ length: days }, (_, dayIndex) => {
      const day = dayIndex + 1;
      const locked = isFutureDate(day);
      const classes = [
        "day-chip",
        habit.checks[dayIndex] ? "done" : "",
        locked ? "locked" : "",
        isToday(day) ? "today" : "",
      ].filter(Boolean).join(" ");
      return `<button class="${classes}" data-toggle="${habitIndex}:${dayIndex}" ${locked ? "disabled" : ""}>${day}</button>`;
    }).join("");
    return `
      <article class="mobile-habit-card">
        <div class="mobile-habit-head">
          <div>
            <input class="habit-title mobile-title" data-habit-name="${habitIndex}" value="${escapeAttr(habit.name)}" />
            <small>${done} / ${habit.goal} complete</small>
          </div>
          <strong>${score}%</strong>
        </div>
        <div class="mobile-card-meter"><i style="width:${score}%"></i></div>
        <div class="mobile-days">${chips}</div>
      </article>
    `;
  }).join("");
}

function renderMetrics() {
  const complete = totalCompleted();
  const available = totalAvailable();
  const overall = percent(complete, available);
  $("#overallPercent").textContent = percentLabel(complete, available);
  $("#overallMeter").style.width = `${overall}%`;
  $("#overallRatio").textContent = `${complete} / ${available} completed`;
  $("#monthTitle").textContent = `${monthNames[state.month]} ${state.year}`;

  const dayIndex = state.selectedDay - 1;
  const todayDone = dayCompleted(dayIndex);
  $("#todayPercent").textContent = `${percent(todayDone, state.dailyGoal)}%`;
  $("#todayLabel").textContent = `Day ${state.selectedDay}: ${todayDone} / ${state.dailyGoal}`;
  const stats = dayStats();
  $("#activeDaysCount").textContent = stats.active;
  $("#lockedDaysCount").textContent = stats.locked;
  $("#bestDayLabel").textContent = stats.best?.done ? `Day ${stats.best.day}` : "None";

  const ranked = rankedHabits();
  $("#bestHabit").textContent = ranked[0]?.name || "-";
  $("#bestHabitMeta").textContent = ranked[0]
    ? `${ranked[0].done} / ${ranked[0].goal} completed`
    : "0 completed";
}

function renderBars() {
  const days = daysInMonth(state.year, state.month);
  dailyBars.style.setProperty("--days", days);
  dailyBars.innerHTML = Array.from({ length: days }, (_, index) => {
    const day = index + 1;
    const value = Math.min(dayCompleted(index) / state.dailyGoal, 1);
    const locked = isFutureDate(day);
    const classes = ["bar", isToday(day) ? "today" : "", locked ? "future" : ""]
      .filter(Boolean)
      .join(" ");
    return `
      <button class="${classes}" style="--value:${value}" data-day="${day}" ${locked ? "disabled" : ""} title="Day ${day}: ${locked ? "Locked" : `${Math.round(value * 100)}%`}">
        <span class="bar-fill"></span>
        <small>${day}</small>
      </button>
    `;
  }).join("");
}

function renderTable() {
  const days = daysInMonth(state.year, state.month);
  const headerDays = Array.from({ length: days }, (_, index) => {
    const day = index + 1;
    return `<th title="${monthNames[state.month]} ${day}">${dayLabel(day)}<br>${day}</th>`;
  }).join("");

  const rows = state.dailyHabits.map((habit, habitIndex) => {
    const done = completedForHabit(habit);
    const dayCells = Array.from({ length: days }, (_, dayIndex) => {
      const day = dayIndex + 1;
      const locked = isFutureDate(day);
      const classes = [habit.checks[dayIndex] ? "done" : "", locked ? "locked" : ""]
        .filter(Boolean)
        .join(" ");
      return `
        <td class="check-cell">
          <button class="${classes}" data-toggle="${habitIndex}:${dayIndex}" ${locked ? "disabled" : ""} aria-label="${locked ? "Locked future date" : `Toggle ${habit.name} day ${day}`}"></button>
        </td>
      `;
    }).join("");
    return `
      <tr>
        <td class="habit-name">
          <input class="habit-title" data-habit-name="${habitIndex}" value="${escapeAttr(habit.name)}" />
        </td>
        ${dayCells}
        <td class="goal-cell"><input data-habit-goal="${habitIndex}" type="number" min="1" max="${days}" value="${habit.goal}" /></td>
        <td class="summary-cell">${done} / ${habit.goal}</td>
        <td class="summary-cell">${percent(Math.min(done, habit.goal), habit.goal)}%</td>
        <td><button class="btn danger" data-delete-habit="${habitIndex}">Delete</button></td>
      </tr>
    `;
  }).join("");

  habitTable.innerHTML = `
    <thead>
      <tr>
        <th class="habit-name">Habit</th>
        ${headerDays}
        <th>Goal</th>
        <th>Progress</th>
        <th>%</th>
        <th></th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  `;
}

function rankedHabits() {
  return state.dailyHabits
    .map((habit) => {
      const done = completedForHabit(habit);
      return {
        name: habit.name,
        done,
        goal: habit.goal,
        score: Math.min(done / habit.goal, 1),
      };
    })
    .sort((a, b) => b.score - a.score || b.done - a.done)
    .slice(0, 10);
}

function renderLeaderboard() {
  const ranked = rankedHabits();
  leaderboardList.innerHTML = ranked.length
    ? ranked.map((habit, index) => `
      <div class="rank-row">
        <b>${index + 1}</b>
        <span>${escapeHtml(habit.name)}</span>
        <strong>${percent(Math.min(habit.done, habit.goal), habit.goal)}%</strong>
        <div class="mini-meter"><i style="--width:${Math.round(habit.score * 100)}%"></i></div>
      </div>
    `).join("")
    : "<p>No habits yet.</p>";
}

function renderTasks(type) {
  const target = type === "weekly" ? weeklyTasks : monthlyTasks;
  const data = type === "weekly" ? state.weeklyHabits[state.selectedWeek] : state.monthlyHabits;
  const done = data.filter((task) => task.done).length;
  const progressTarget = type === "weekly" ? $("#weeklyProgress") : $("#monthlyProgress");
  progressTarget.textContent = `${done} / ${data.length} complete`;
  const template = $("#taskTemplate");
  target.innerHTML = "";
  data.forEach((task, index) => {
    const node = template.content.firstElementChild.cloneNode(true);
    const checkbox = node.querySelector("input");
    const label = node.querySelector("span");
    const button = node.querySelector("button");
    checkbox.checked = task.done;
    label.textContent = task.name;
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      renderTasks(type);
      saveState();
    });
    node.addEventListener("click", (event) => {
      if (event.target === button || event.target === checkbox) return;
      checkbox.checked = !checkbox.checked;
      task.done = checkbox.checked;
      renderTasks(type);
      saveState();
    });
    label.addEventListener("input", () => {
      task.name = label.textContent.trim() || "Untitled task";
      saveState();
    });
    button.addEventListener("click", () => {
      data.splice(index, 1);
      render();
    });
    target.append(node);
  });
}

function addHabit() {
  const days = daysInMonth(state.year, state.month);
  state.dailyHabits.push({
    name: "New habit",
    goal: days,
    checks: Array(days).fill(false),
  });
  render();
}

function clearMonth() {
  if (!confirm("Clear all daily checkmarks for this month?")) return;
  state.dailyHabits.forEach((habit) => {
    habit.checks = habit.checks.map(() => false);
  });
  render();
}

function download(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function exportCsv() {
  const days = daysInMonth(state.year, state.month);
  const header = ["Habit", "Goal", ...Array.from({ length: days }, (_, index) => index + 1), "Completed", "Percent"];
  const rows = state.dailyHabits.map((habit) => {
    const done = completedForHabit(habit);
    return [
      habit.name,
      habit.goal,
      ...habit.checks.map((checked) => (checked ? "TRUE" : "FALSE")),
      done,
      `${percent(Math.min(done, habit.goal), habit.goal)}%`,
    ];
  });
  const csv = [header, ...rows]
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  download(`habit-tracker-${state.year}-${state.month + 1}.csv`, csv, "text/csv;charset=utf-8");
}

function exportJson() {
  download(
    `habit-tracker-${state.year}-${state.month + 1}.json`,
    JSON.stringify(state, null, 2),
    "application/json",
  );
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("\n", " ");
}

document.addEventListener("click", (event) => {
  const trigger = event.target.closest(".custom-select-trigger");
  if (trigger) {
    const custom = trigger.closest(".custom-select");
    const isOpen = custom.classList.contains("open");
    document.querySelectorAll(".custom-select.open").forEach((item) => item.classList.remove("open"));
    custom.classList.toggle("open", !isOpen);
    trigger.setAttribute("aria-expanded", String(!isOpen));
    return;
  }

  const option = event.target.closest(".custom-select-menu [data-value]");
  if (option) {
    const shell = option.closest(".select-shell");
    const select = shell.querySelector("select");
    select.value = option.dataset.value;
    document.querySelectorAll(".custom-select.open").forEach((item) => {
      item.classList.remove("open");
      item.querySelector(".custom-select-trigger")?.setAttribute("aria-expanded", "false");
    });
    select.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }

  if (!event.target.closest(".custom-select")) {
    document.querySelectorAll(".custom-select.open").forEach((item) => {
      item.classList.remove("open");
      item.querySelector(".custom-select-trigger")?.setAttribute("aria-expanded", "false");
    });
  }

  const toggle = event.target.closest("[data-toggle]");
  if (toggle) {
    const [habitIndex, dayIndex] = toggle.dataset.toggle.split(":").map(Number);
    if (isFutureDate(dayIndex + 1)) return;
    state.dailyHabits[habitIndex].checks[dayIndex] = !state.dailyHabits[habitIndex].checks[dayIndex];
    state.selectedDay = dayIndex + 1;
    render();
  }

  const deleteHabit = event.target.closest("[data-delete-habit]");
  if (deleteHabit) {
    state.dailyHabits.splice(Number(deleteHabit.dataset.deleteHabit), 1);
    render();
  }

  const bar = event.target.closest("[data-day]");
  if (bar) {
    if (isFutureDate(Number(bar.dataset.day))) return;
    state.selectedDay = Number(bar.dataset.day);
    render();
  }
});

document.addEventListener("input", (event) => {
  if (event.target.matches("[data-habit-name]")) {
    state.dailyHabits[Number(event.target.dataset.habitName)].name = event.target.value;
    saveState();
    renderMetrics();
    renderLeaderboard();
  }
  if (event.target.matches("[data-habit-goal]")) {
    state.dailyHabits[Number(event.target.dataset.habitGoal)].goal = Number(event.target.value || 1);
    render();
  }
  if (event.target.matches("#yearInput") && event.target.value) {
    state.year = Number(event.target.value);
    state = normalizeState(state);
    renderMetrics();
    renderBars();
    renderTable();
    saveState();
  }
  if (event.target.matches("#dailyGoalInput") && event.target.value) {
    state.dailyGoal = Number(event.target.value);
    renderMetrics();
    renderBars();
    saveState();
  }
});

$("#monthSelect").addEventListener("change", (event) => {
  state.month = Number(event.target.value);
  render();
});

$("#yearInput").addEventListener("change", (event) => {
  state.year = Number(event.target.value || todayParts().year);
  render();
});

$("#dailyGoalInput").addEventListener("change", (event) => {
  state.dailyGoal = Number(event.target.value || 1);
  render();
});

$("#weekSelect").addEventListener("change", (event) => {
  state.selectedWeek = Number(event.target.value);
  saveState();
});

$("#addHabit").addEventListener("click", addHabit);
$("#clearMonth").addEventListener("click", clearMonth);
$("#saveSnapshot").addEventListener("click", () => {
  saveState();
  $("#saveSnapshot").textContent = "Saved";
  setTimeout(() => ($("#saveSnapshot").textContent = "Save"), 900);
});
$("#markToday").addEventListener("click", () => {
  const now = new Date();
  state.month = now.getMonth();
  state.year = now.getFullYear();
  state.selectedDay = now.getDate();
  render();
});
$("#exportCsv").addEventListener("click", exportCsv);
$("#exportJson").addEventListener("click", exportJson);
$("#resetData").addEventListener("click", () => {
  if (!confirm("Reset the app to the original spreadsheet data?")) return;
  localStorage.removeItem(storageKey);
  state = normalizeState(structuredClone(seedState));
  render();
});

document.querySelectorAll("[data-add-task]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.addTask === "weekly") {
      state.weeklyHabits[state.selectedWeek].push({ name: "New weekly task", done: false });
    } else {
      state.monthlyHabits.push({ name: "New monthly task", done: false });
    }
    render();
  });
});

$("#importJson").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    state = normalizeState(JSON.parse(await file.text()));
    render();
  } catch {
    alert("That JSON file could not be imported.");
  } finally {
    event.target.value = "";
  }
});

render();
