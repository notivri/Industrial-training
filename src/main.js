import "./style.css";
import {
  activeCount,
  addTodo,
  clearCompleted,
  pluralizeTasks,
  removeTodo,
  renameTodo,
  setAllDone,
  toggleTodo,
  visibleTodos,
} from "./model.js";
import {
  createTodo,
  deleteTodo,
  deleteTodos,
  loadTodos,
  saveTodos,
  updateTodo,
} from "./storage.js";

const state = {
  todos: [],
  filter: "all",
  editingId: null,
};

const elements = {
  form: document.querySelector(".new-todo"),
  input: document.querySelector(".new-todo-input"),
  list: document.querySelector(".todo-list"),
  main: document.querySelector(".main"),
  footer: document.querySelector(".footer"),
  count: document.querySelector(".todo-count"),
  toggleAll: document.querySelector(".toggle-all"),
  clear: document.querySelector(".clear-completed"),
  empty: document.querySelector(".empty"),
  note: document.querySelector(".note"),
};

function readFilter() {
  if (window.location.hash === "#/active") {
    return "active";
  }
  if (window.location.hash === "#/completed") {
    return "completed";
  }
  return "all";
}

function createItem(todo) {
  const item = document.createElement("li");
  item.dataset.id = todo.id;
  if (todo.done) {
    item.classList.add("completed");
  }
  if (state.editingId === todo.id) {
    item.classList.add("editing");
  }

  const view = document.createElement("div");
  view.className = "view";

  const toggle = document.createElement("input");
  toggle.type = "checkbox";
  toggle.className = "toggle";
  toggle.checked = todo.done;
  toggle.setAttribute("aria-label", "Отметить задачу");

  const label = document.createElement("label");
  label.textContent = todo.title;

  const destroy = document.createElement("button");
  destroy.type = "button";
  destroy.className = "destroy";
  destroy.setAttribute("aria-label", "Удалить задачу");
  destroy.innerHTML =
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  view.append(toggle, label, destroy);
  item.append(view);

  if (state.editingId === todo.id) {
    const edit = document.createElement("input");
    edit.type = "text";
    edit.className = "edit";
    edit.value = todo.title;
    edit.maxLength = 120;
    edit.setAttribute("aria-label", "Название задачи");
    item.append(edit);
  }

  return item;
}

function renderCount() {
  const count = activeCount(state.todos);
  const strong = document.createElement("strong");
  strong.textContent = String(count);
  elements.count.replaceChildren("осталось ", strong, " " + pluralizeTasks(count));
}

function renderToggleAll() {
  const doneCount = state.todos.filter((todo) => todo.done).length;
  const allDone = state.todos.length > 0 && doneCount === state.todos.length;
  elements.toggleAll.checked = allDone;
  elements.toggleAll.indeterminate = doneCount > 0 && !allDone;
}

function renderFilters() {
  document.querySelectorAll(".filters a").forEach((link) => {
    const selected = link.dataset.filter === state.filter;
    link.classList.toggle("selected", selected);
    if (selected) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function render() {
  const visible = visibleTodos(state.todos, state.filter);
  elements.list.replaceChildren(...visible.map(createItem));
  elements.main.hidden = state.todos.length === 0;
  elements.footer.hidden = state.todos.length === 0;
  elements.clear.hidden = !state.todos.some((todo) => todo.done);
  elements.empty.hidden = visible.length !== 0;

  if (state.todos.length === 0) {
    elements.empty.textContent = "Пока нет дел";
  } else if (state.filter === "active") {
    elements.empty.textContent = "Нет активных дел";
  } else if (state.filter === "completed") {
    elements.empty.textContent = "Нет выполненных дел";
  }

  renderCount();
  renderToggleAll();
  renderFilters();

  const edit = elements.list.querySelector(".edit");
  if (edit) {
    edit.focus();
    edit.setSelectionRange(edit.value.length, edit.value.length);
  }
}

async function reloadTodos() {
  try {
    const todos = await loadTodos();
    state.todos = todos.sort((first, second) => first.id - second.id);
  } catch {
    elements.note.textContent = "Не удалось прочитать данные. Проверьте настройки браузера.";
  }
  render();
}

function saveEdit(input) {
  const item = input.closest("li");
  const id = Number(item.dataset.id);
  if (state.editingId !== id) {
    return;
  }

  const title = input.value.trim();
  state.editingId = null;

  if (!title) {
    state.todos = removeTodo(state.todos, id);
    render();
    deleteTodo(id).catch(reloadTodos);
    return;
  }

  state.todos = renameTodo(state.todos, id, title);
  render();
  const todo = state.todos.find((entry) => entry.id === id);
  updateTodo(todo).catch(reloadTodos);
}

elements.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = elements.input.value.trim();
  if (!title) {
    return;
  }

  elements.input.value = "";
  try {
    const id = await createTodo(title);
    state.todos = addTodo(state.todos, { id, title, done: false });
    render();
  } catch {
    elements.note.textContent = "Не удалось сохранить задачу.";
  }
});

elements.list.addEventListener("change", async (event) => {
  const toggle = event.target.closest(".toggle");
  if (!toggle) {
    return;
  }

  const id = Number(toggle.closest("li").dataset.id);
  state.todos = toggleTodo(state.todos, id);
  render();

  const todo = state.todos.find((entry) => entry.id === id);
  try {
    await updateTodo(todo);
  } catch {
    await reloadTodos();
  }
});

elements.list.addEventListener("click", async (event) => {
  const button = event.target.closest(".destroy");
  if (!button) {
    return;
  }

  const id = Number(button.closest("li").dataset.id);
  state.todos = removeTodo(state.todos, id);
  render();

  try {
    await deleteTodo(id);
  } catch {
    await reloadTodos();
  }
});

elements.list.addEventListener("dblclick", (event) => {
  const label = event.target.closest("label");
  if (!label) {
    return;
  }

  state.editingId = Number(label.closest("li").dataset.id);
  render();
});

elements.list.addEventListener("keydown", (event) => {
  const input = event.target.closest(".edit");
  if (!input) {
    return;
  }

  if (event.key === "Enter") {
    event.preventDefault();
    saveEdit(input);
  } else if (event.key === "Escape") {
    state.editingId = null;
    render();
  }
});

elements.list.addEventListener("focusout", (event) => {
  const input = event.target.closest(".edit");
  if (input) {
    saveEdit(input);
  }
});

elements.toggleAll.addEventListener("change", async () => {
  const done = elements.toggleAll.checked;
  state.todos = setAllDone(state.todos, done);
  render();

  try {
    await saveTodos(state.todos);
  } catch {
    await reloadTodos();
  }
});

elements.clear.addEventListener("click", async () => {
  const ids = state.todos.filter((todo) => todo.done).map((todo) => todo.id);
  state.todos = clearCompleted(state.todos);
  render();

  try {
    await deleteTodos(ids);
  } catch {
    await reloadTodos();
  }
});

window.addEventListener("hashchange", () => {
  state.filter = readFilter();
  state.editingId = null;
  render();
});

async function start() {
  if (!window.location.hash) {
    history.replaceState(null, "", "#/");
  }
  state.filter = readFilter();
  await reloadTodos();
}

start();
