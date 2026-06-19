// ===== CONFIG =====
// Once your AWS API Gateway is ready, set this to your endpoint URL
// Example: "https://abc123.execute-api.ap-south-1.amazonaws.com/prod/todos"
const API_URL = ""; // leave empty to use localStorage only

// ===== STATE =====
let todos = [];
let currentFilter = "all";

// ===== DOM ELEMENTS =====
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const emptyState = document.getElementById("emptyState");
const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const doneCount = document.getElementById("doneCount");
const filterBtns = document.querySelectorAll(".filter-btn");
const clearDoneBtn = document.getElementById("clearDone");
const toast = document.getElementById("toast");
const syncStatus = document.getElementById("syncStatus");

// ===== INIT =====
function init() {
  loadTodos();
  render();

  if (API_URL) {
    syncStatus.innerHTML = `<span class="sync-dot"></span> Connected to cloud`;
  }
}

// ===== STORAGE (localStorage version, replace with API calls later) =====
function loadTodos() {
  const saved = localStorage.getItem("cloudtask_todos");
  todos = saved ? JSON.parse(saved) : [];
}

function saveTodos() {
  localStorage.setItem("cloudtask_todos", JSON.stringify(todos));

  // ===== AWS API HOOK (uncomment & adapt once Lambda is ready) =====
  // if (API_URL) {
  //   fetch(API_URL, {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" },
  //     body: JSON.stringify({ todos })
  //   }).catch(err => console.error("Sync failed:", err));
  // }
}

// ===== CRUD ACTIONS =====
function addTodo(text) {
  const newTodo = {
    id: Date.now().toString(),
    text: text.trim(),
    done: false,
    createdAt: new Date().toISOString()
  };
  todos.unshift(newTodo);
  saveTodos();
  render();
  showToast("Task added ✨");
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.done = !todo.done;
    saveTodos();
    render();
  }
}

function deleteTodo(id) {
  const item = document.querySelector(`[data-id="${id}"]`);
  if (item) {
    item.classList.add("removing");
    setTimeout(() => {
      todos = todos.filter(t => t.id !== id);
      saveTodos();
      render();
    }, 280);
  }
}

function clearCompleted() {
  const hadDone = todos.some(t => t.done);
  todos = todos.filter(t => !t.done);
  saveTodos();
  render();
  if (hadDone) showToast("Completed tasks cleared 🧹");
}

// ===== RENDER =====
function render() {
  // filter
  let filtered = todos;
  if (currentFilter === "pending") filtered = todos.filter(t => !t.done);
  if (currentFilter === "done") filtered = todos.filter(t => t.done);

  // list
  todoList.innerHTML = "";
  filtered.forEach(todo => {
    const li = document.createElement("li");
    li.className = "todo-item";
    li.dataset.id = todo.id;
    li.innerHTML = `
      <div class="todo-checkbox ${todo.done ? "checked" : ""}"></div>
      <span class="todo-text ${todo.done ? "done" : ""}">${escapeHtml(todo.text)}</span>
      <button class="delete-btn" title="Delete">✕</button>
    `;

    li.querySelector(".todo-checkbox").addEventListener("click", () => toggleTodo(todo.id));
    li.querySelector(".delete-btn").addEventListener("click", () => deleteTodo(todo.id));

    todoList.appendChild(li);
  });

  // empty state
  emptyState.classList.toggle("visible", filtered.length === 0);

  // stats
  totalCount.textContent = todos.length;
  pendingCount.textContent = todos.filter(t => !t.done).length;
  doneCount.textContent = todos.filter(t => t.done).length;

  animateNumbers();
}

function animateNumbers() {
  [totalCount, pendingCount, doneCount].forEach(el => {
    el.style.transform = "scale(1.2)";
    setTimeout(() => (el.style.transform = "scale(1)"), 150);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ===== TOAST =====
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// ===== EVENT LISTENERS =====
todoForm.addEventListener("submit", e => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;
  addTodo(text);
  todoInput.value = "";
  todoInput.focus();
});

filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearDoneBtn.addEventListener("click", clearCompleted);

// ===== START =====
init();