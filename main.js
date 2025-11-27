const activityForm = document.getElementById("activityForm");
const tableBody = document.getElementById("activityTableBody");
const emptyState = document.getElementById("emptyState");

const statTotal = document.getElementById("statTotal");
const statCompleted = document.getElementById("statCompleted");
const statPending = document.getElementById("statPending");
const statHours = document.getElementById("statHours");

const searchInput = document.getElementById("search");
const filterButtons = document.querySelectorAll(".btn-filter");
const sortSelect = document.getElementById("sort");

const rowTemplate = document.getElementById("rowTemplate");

// Modal
const editModal = document.getElementById("editModal");
const btnCloseModal = document.getElementById("btnCloseModal");
const btnCancelEdit = document.getElementById("btnCancelEdit");
const editForm = document.getElementById("editForm");

// Theme toggle
const btnToggleTheme = document.getElementById("btnToggleTheme");

// Array principal
let activities = [];
let editId = null;

// =========================
// FUNCIONES
// =========================

function renderActivities() {
  tableBody.innerHTML = "";

  let filtered = filterActivities(searchInput.value, getActiveFilter());
  let sorted = sortActivities(filtered);

  if (sorted.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  sorted.forEach((act) => {
    const clone = rowTemplate.content.cloneNode(true);
    const row = clone.querySelector("tr");

    row.dataset.id = act.id;
    row.dataset.status = act.completed ? "completada" : "pendiente";

    // Complete checkbox
    const checkbox = clone.querySelector(".row-complete");
    checkbox.checked = act.completed;
    checkbox.addEventListener("change", () => toggleComplete(act.id));

    clone.querySelector(".row-title").textContent = act.title;
    clone.querySelector(".row-subject").textContent = act.subject;
    clone.querySelector(".row-type").textContent = act.type;

    // Prioridad
    const badge = clone.querySelector(".badge--priority");
    badge.textContent = act.priority;
    badge.classList.add(`badge--${act.priority}`);

    clone.querySelector(".row-deadline").textContent = act.deadline || "-";
    clone.querySelector(".row-time").textContent = act.estimatedTime || 0;

    // Acciones
    clone.querySelector(".btn-edit").addEventListener("click", () => openEdit(act.id));
    clone.querySelector(".btn-delete").addEventListener("click", () => deleteActivity(act.id));

    tableBody.appendChild(clone);
  });

  updateStats();
}

function updateStats() {
  const total = activities.length;
  const completed = activities.filter((a) => a.completed).length;
  const pending = total - completed;
  const hours = activities.reduce((acc, a) => acc + Number(a.estimatedTime || 0), 0);

  statTotal.textContent = total;
  statCompleted.textContent = completed;
  statPending.textContent = pending;
  statHours.textContent = hours;
}

function addActivity(data) {
  activities.push({
    id: crypto.randomUUID(),
    title: data.title,
    subject: data.subject,
    type: data.type,
    difficulty: data.difficulty,
    priority: data.priority,
    estimatedTime: data.estimatedTime,
    deadline: data.deadline,
    notes: data.notes,
    isImportant: data.isImportant,
    completed: false
  });

  renderActivities();
}

function toggleComplete(id) {
  const act = activities.find((a) => a.id === id);
  act.completed = !act.completed;
  renderActivities();
}

function deleteActivity(id) {
  activities = activities.filter((a) => a.id !== id);
  renderActivities();
}

function openEdit(id) {
  editId = id;
  const act = activities.find((a) => a.id === id);

  document.getElementById("editTitle").value = act.title;
  document.getElementById("editSubject").value = act.subject;
  document.getElementById("editType").value = act.type;
  document.getElementById("editDeadline").value = act.deadline;

  editModal.setAttribute("aria-hidden", "false");
}

function closeEdit() {
  editModal.setAttribute("aria-hidden", "true");
}

function saveEdit(data) {
  const act = activities.find((a) => a.id === editId);

  act.title = data.title;
  act.subject = data.subject;
  act.type = data.type;
  act.deadline = data.deadline;

  closeEdit();
  renderActivities();
}

function filterActivities(text, filter) {
  return activities.filter((a) => {
    const matchesText =
      a.title.toLowerCase().includes(text.toLowerCase()) ||
      a.subject.toLowerCase().includes(text.toLowerCase());

    const matchesFilter =
      filter === "todas" ||
      (filter === "pendientes" && !a.completed) ||
      (filter === "completadas" && a.completed);

    return matchesText && matchesFilter;
  });
}

function getActiveFilter() {
  return document.querySelector(".btn-filter.is-active").dataset.filter;
}

function sortActivities(list) {
  const sortBy = sortSelect.value;

  if (sortBy === "fecha") {
    return [...list].sort((a, b) => (a.deadline || "").localeCompare(b.deadline || ""));
  }

  if (sortBy === "prioridad") {
    const order = { alta: 3, media: 2, baja: 1 };
    return [...list].sort((a, b) => order[b.priority] - order[a.priority]);
  }

  if (sortBy === "titulo") {
    return [...list].sort((a, b) => a.title.localeCompare(b.title));
  }

  return list;
}

// =========================
// EVENTOS
// =========================

// Agregar actividad
activityForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const formData = new FormData(activityForm);

  addActivity({
    title: formData.get("title"),
    subject: formData.get("subject"),
    type: formData.get("type"),
    difficulty: formData.get("difficulty"),
    estimatedTime: formData.get("estimatedTime"),
    priority: formData.get("priority"),
    deadline: formData.get("deadline"),
    notes: formData.get("notes"),
    isImportant: formData.get("isImportant") === "on"
  });

  activityForm.reset();
});

// Búsqueda
searchInput.addEventListener("input", renderActivities);

// Filtros
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    renderActivities();
  });
});

// Ordenar
sortSelect.addEventListener("change", renderActivities);

// Edit modal
btnCloseModal.addEventListener("click", closeEdit);
btnCancelEdit.addEventListener("click", closeEdit);

editForm.addEventListener("submit", (e) => {
  e.preventDefault();

  saveEdit({
    title: document.getElementById("editTitle").value,
    subject: document.getElementById("editSubject").value,
    type: document.getElementById("editType").value,
    deadline: document.getElementById("editDeadline").value
  });
});

// Tema claro/oscuro
btnToggleTheme.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

// =========================
// INICIO
// =========================
renderActivities();
