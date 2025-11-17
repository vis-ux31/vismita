// --- LOCALSTORAGE KEYS ---
// users: [{username, password}] (admin:admin exists by default)
// todos: [{id, text, completed, username}]
// currentUser: {username}

if (!localStorage.getItem("users")) {
  localStorage.setItem("users", JSON.stringify([{ username: "admin", password: "admin" }]));
}
if (!localStorage.getItem("todos")) {
  localStorage.setItem("todos", JSON.stringify([]));
}

function getUsers() {
  return JSON.parse(localStorage.getItem("users") || "[]");
}
function setUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}
function getTodos() {
  return JSON.parse(localStorage.getItem("todos") || "[]");
}
function setTodos(todos) {
  localStorage.setItem("todos", JSON.stringify(todos));
}
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}
function setCurrentUser(user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
}


// ---- AUTH ----
function login() {
  let username = document.getElementById("login-username").value.trim();
  let password = document.getElementById("login-password").value;
  let user = getUsers().find(u => u.username === username && u.password === password);
  if (user) {
    setCurrentUser(user);
    renderApp();
  } else {
    showAuthMessage("Invalid login!");
  }
}

function register() {
  let username = document.getElementById("login-username").value.trim();
  let password = document.getElementById("login-password").value;
  if (!username || !password) {
    showAuthMessage("Username and password required!");
    return;
  }
  let users = getUsers();
  if (users.find(u => u.username === username)) {
    showAuthMessage("Username already exists.");
    return;
  }
  users.push({ username, password });
  setUsers(users);
  showAuthMessage("Registered! Please log in.");
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.reload();
}

function showAuthMessage(msg) {
  let el = document.getElementById("auth-message");
  if (el) el.innerText = msg;
}

function renderApp() {
  let user = getCurrentUser();
  if (user) {
    document.getElementById("auth-container").style.display = "none";
    document.getElementById("todo-container").style.display = "";
    if (user.username === "admin") document.getElementById("admin-link").style.display = "";
    renderTodos();
  }
}
window.renderApp = renderApp;

// ---- TODOS ----
function addTodo() {
  let input = document.getElementById("new-todo");
  let text = input.value.trim();
  if (!text) return;
  let user = getCurrentUser();
  let todos = getTodos();
  todos.push({
    id: Date.now(),
    text,
    completed: false,
    username: user.username,
  });
  setTodos(todos);
  input.value = "";
  renderTodos();
}

function renderTodos(filter = "all") {
  let user = getCurrentUser();
  let todos = getTodos().filter(t => t.username === user.username);
  if (filter === "complete") todos = todos.filter(t => t.completed);
  else if (filter === "incomplete") todos = todos.filter(t => !t.completed);
  let ul = document.getElementById("todo-list");
  ul.innerHTML = "";
  todos.forEach(todo => {
    let li = document.createElement("li");
    li.className = todo.completed ? "complete" : "";
    // Checkbox
    let cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!todo.completed;
    cb.onclick = () => toggleTodo(todo.id);
    // Editable span
    let span = document.createElement("span");
    span.textContent = todo.text;
    span.className = "editable";
    span.onclick = () => editTodoPrompt(todo.id, todo.text);
    // Delete btn
    let delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.onclick = () => deleteTodo(todo.id);

    li.appendChild(cb);
    li.appendChild(span);
    li.appendChild(delBtn);
    ul.appendChild(li);
  });
}

function editTodoPrompt(id, oldText) {
  let newText = prompt("Edit task:", oldText);
  if (newText !== null && newText.trim() !== "") {
    let todos = getTodos();
    let todo = todos.find(t => t.id === id);
    if (todo) {
      todo.text = newText.trim();
      setTodos(todos);
      renderTodos();
    }
  }
}

function deleteTodo(id) {
  let todos = getTodos().filter(t => t.id !== id);
  setTodos(todos);
  renderTodos();
}

function toggleTodo(id) {
  let todos = getTodos();
  let todo = todos.find(t => t.id === id);
  if (todo) todo.completed = !todo.completed;
  setTodos(todos);
  renderTodos();
}

function filterTodos(f) {
  renderTodos(f);
}

// ---- ADMIN ----
window.renderAdminUsers = function () {
  let users = getUsers();
  let select = document.getElementById("user-filter");
  select.innerHTML = '<option value="">All Users</option>';
  users.forEach(u => {
    select.innerHTML += `<option value="${u.username}">${u.username}</option>`;
  });
};

window.renderAdminTodos = function () {
  let userSel = document.getElementById("user-filter").value;
  let statSel = document.getElementById("status-filter").value;
  let table = document.querySelector("#admin-table tbody");
  let todos = getTodos();
  if (userSel) todos = todos.filter(t => t.username === userSel);
  if (statSel === "complete") todos = todos.filter(t => t.completed);
  else if (statSel === "incomplete") todos = todos.filter(t => !t.completed);
  table.innerHTML = "";
  todos.forEach(todo => {
    let tr = document.createElement("tr");
    tr.innerHTML =
      `<td>${todo.username}</td>
       <td>${todo.text}</td>
       <td>${todo.completed ? "Complete" : "Incomplete"}</td>`;
    table.appendChild(tr);
  });
};

// ---- AUTO INIT ----
document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("auth-container")) renderApp();
});