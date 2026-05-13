const { fileText } = require("../utils/project");

function generatedAdminHtml() {
  return fileText(function () {/*
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Admin</title>
    <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@100..900&amp;display=swap" rel="stylesheet" />

    <style>
      :root {
        --bg: #0b0d10;
        --panel: #111418;
        --panel-2: #151922;
        --line: #252a33;
        --line-2: #303642;
        --text: #e5e7eb;
        --muted: #8b949e;
        --soft: #c9d1d9;
        --accent: #ff8a1f;
        --accent-2: #ffb05c;
        --accent-border: rgba(255, 146, 43, .42);
        --accent-border-soft: rgba(255, 146, 43, .28);
        --danger: #ef4444;
        --success: #22c55e;
        --warning: #eab308;
        --radius: 14px;
        --shadow: 0 18px 45px rgba(0, 0, 0, .32);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        font-family: "Lexend", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background:
          radial-gradient(circle at top left, rgba(255, 124, 0, .44), transparent 34%),
          radial-gradient(circle at top right, rgba(255, 255, 255, .24), transparent 30%),
          radial-gradient(circle at bottom center, rgba(255, 94, 0, .30), transparent 40%),
          linear-gradient(135deg, #140700 0%, #2a1100 28%, #ff5e00 72%, #fff5ec 100%),
          var(--bg);
        color: var(--text);
      }

      header {
        position: sticky;
        top: 0;
        z-index: 10;
        background: rgba(20, 7, 0, .66);
        backdrop-filter: blur(18px);
        border-bottom: 1px solid var(--accent-border-soft);
        padding: 16px 28px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      header strong {
        letter-spacing: -.04em;
        font-size: 18px;
        color: var(--accent);
      }

      main {
        max-width: 1440px;
        margin: 28px auto;
        padding: 0 18px 40px;
      }

      .card {
        background: linear-gradient(180deg, rgba(21, 25, 34, .98), rgba(17, 20, 24, .98));
        border: 1px solid var(--accent-border-soft);
        border-radius: var(--radius);
        padding: 22px;
        margin-bottom: 18px;
        box-shadow: var(--shadow);
      }

      h1, h2, h3 {
        margin-top: 0;
        letter-spacing: -.04em;
      }

      h1 {
        font-size: 28px;
      }

      h2 {
        font-size: 20px;
        color: #fff4e8;
      }

      h3 {
        font-size: 16px;
        color: var(--soft);
      }

      p {
        color: var(--muted);
      }

      label {
        display: block;
        font-size: 11px;
        font-weight: 700;
        margin-top: 12px;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: .06em;
      }

      input, select, textarea, button {
        width: 100%;
        margin-top: 6px;
        padding: 11px 12px;
        border: 1px solid var(--line-2);
        border-radius: 10px;
        font-size: 14px;
        background: #0d1117;
        color: var(--text);
      }

      input:focus, select:focus, textarea:focus {
        outline: none;
        border-color: var(--accent);
        box-shadow: 0 0 0 3px rgba(255, 138, 31, .18);
      }

      input::placeholder,
      textarea::placeholder {
        color: rgba(255, 168, 92, .86);
      }

      textarea {
        min-height: 76px;
        resize: vertical;
      }

      button {
        background: linear-gradient(180deg, #ffb05c, #ff8a1f);
        color: #160900;
        cursor: pointer;
        border: 1px solid rgba(255, 196, 133, .55);
        font-weight: 700;
      }

      button:hover {
        border-color: #ffd1a3;
        filter: brightness(1.08);
      }

      button.secondary {
        background: rgba(255, 138, 31, .10);
        color: #ffd8b0;
        border-color: rgba(255, 138, 31, .28);
      }

      button.danger {
        background: rgba(239, 68, 68, .14);
        color: #fecaca;
        border-color: rgba(239, 68, 68, .38);
      }

      button.action {
        background: rgba(34, 197, 94, .13);
        color: #bbf7d0;
        border-color: rgba(34, 197, 94, .38);
      }

      button.light {
        background: rgba(255, 138, 31, .12);
        color: #ffe0bf;
        border-color: rgba(255, 138, 31, .22);
      }

      button.inline {
        width: auto;
        padding: 8px 10px;
        margin: 0 4px 0 0;
      }

      button:disabled {
        opacity: .45;
        cursor: not-allowed;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }

      .form-grid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 12px;
        align-items: end;
      }

      .module-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        align-items: end;
      }

      .stat {
        background: #0d1117;
        border: 1px solid var(--accent-border);
        border-radius: 14px;
        padding: 16px;
        box-shadow:
          inset 0 0 0 1px rgba(255, 236, 214, .04),
          0 0 0 1px rgba(255, 102, 0, .05);
      }

      .stat span {
        color: var(--muted);
        font-size: 12px;
      }

      .stat strong {
        display: block;
        font-size: 28px;
        color: var(--text);
        margin-top: 6px;
      }

      .table-wrap {
        overflow-x: auto;
        border: 1px solid var(--accent-border);
        border-radius: 14px;
        margin-top: 18px;
        background: #0d1117;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        min-width: 960px;
      }

      th, td {
        padding: 12px;
        border-bottom: 1px solid var(--line);
        text-align: left;
        font-size: 13px;
        vertical-align: top;
        color: var(--soft);
      }

      th {
        background: rgba(255, 138, 31, .08);
        color: #ffcf9c;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: .06em;
      }

      tr:hover td {
        background: rgba(255, 255, 255, .025);
      }

      .hidden {
        display: none;
      }

      .message {
        margin-top: 12px;
        padding: 10px;
        border-radius: 10px;
        background: rgba(255, 138, 31, .10);
        border: 1px solid rgba(255, 138, 31, .24);
        color: var(--text);
        white-space: pre-wrap;
      }

      .tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 18px;
      }

      .tabs button {
        width: auto;
        background: rgba(255, 138, 31, .08);
        color: #ffcf9c;
        border-color: rgba(255, 138, 31, .18);
        border-radius: 999px;
        padding: 10px 14px;
      }

      .tabs button.active {
        background: var(--accent);
        color: #160900;
        border-color: var(--accent);
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .muted {
        color: var(--muted);
        font-size: 12px;
      }

      .mono {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      }

      .compact-json {
        display: none;
        margin-top: 8px;
        max-width: 420px;
        white-space: pre-wrap;
        background: #05070a;
        color: #ffe8cf;
        padding: 10px;
        border-radius: 10px;
        border: 1px solid var(--accent-border);
      }

      .compact-json.open {
        display: block;
      }

      .pagination {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 12px 0;
      }

      .pagination button {
        width: auto;
      }

      .history-box {
        background: #0d1117;
        border: 1px solid var(--accent-border);
        border-radius: 14px;
        padding: 14px;
        margin-top: 14px;
      }

      @media (max-width: 900px) {
        .grid, .form-grid, .module-grid {
          grid-template-columns: 1fr;
        }

        table {
          min-width: 860px;
        }
      }
    </style>
  </head>

  <body>
    <header>
      <div><strong>Admin Console</strong></div>
      <button id="logoutButton" class="secondary inline hidden">Cerrar sesion</button>
    </header>

    <main>
      <section id="loginView" class="card">
        <h1>Login administrador</h1>

        <form id="loginForm">
          <label>Email</label>
          <input id="loginEmail" type="email" value="admin@admin.com" required />

          <label>Password</label>
          <input id="loginPassword" type="password" value="admin1234" required />

          <button type="submit">Entrar</button>
        </form>

        <div id="loginMessage" class="message hidden"></div>
      </section>

      <section id="adminView" class="hidden">
        <section class="card">
          <h1>Dashboard</h1>
          <p id="currentAdmin"></p>
          <div id="stats" class="grid"></div>
        </section>

        <section id="usersSection" class="card">
          <h2>Usuarios</h2>

          <form id="userForm" class="form-grid">
            <input id="editingUserId" type="hidden" />

            <div>
              <label>Nombre</label>
              <input id="userName" required />
            </div>

            <div>
              <label>Email</label>
              <input id="userEmail" type="email" required />
            </div>

            <div>
              <label>Password</label>
              <input id="userPassword" type="password" />
            </div>

            <div>
              <label>Rol</label>
              <select id="userRole">
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>

            <div>
              <label>Estado</label>
              <select id="userStatus">
                <option value="activo">activo</option>
                <option value="inactivo">inactivo</option>
              </select>
            </div>

            <div class="actions">
              <button id="userSubmitButton" type="submit">Crear usuario</button>
              <button id="cancelUserEditButton" type="button" class="secondary hidden">Cancelar edicion</button>
            </div>
          </form>

          <div id="userMessage" class="message hidden"></div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Creado</th>
                  <th>Actualizado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody id="usersTable"></tbody>
            </table>
          </div>
        </section>

        <section class="card">
          <h2>Modulos CRUD</h2>
          <div id="moduleTabs" class="tabs"></div>
          <div id="moduleContent"></div>
        </section>
      </section>
    </main>

    <script src="/modules.config.js"></script>
    <script src="/admin.js"></script>
  </body>
</html>
*/});
}

function generatedAdminJs() {
  return fileText(function () {/*
const loginView = document.getElementById("loginView");
const adminView = document.getElementById("adminView");
const logoutButton = document.getElementById("logoutButton");
const loginForm = document.getElementById("loginForm");
const usersSection = document.getElementById("usersSection");
const userForm = document.getElementById("userForm");
const editingUserId = document.getElementById("editingUserId");
const cancelUserEditButton = document.getElementById("cancelUserEditButton");
const userSubmitButton = document.getElementById("userSubmitButton");
const loginMessage = document.getElementById("loginMessage");
const userMessage = document.getElementById("userMessage");
const usersTable = document.getElementById("usersTable");
const stats = document.getElementById("stats");
const currentAdmin = document.getElementById("currentAdmin");
const moduleTabs = document.getElementById("moduleTabs");
const moduleContent = document.getElementById("moduleContent");

const CRUD_MODULES = window.APP_CRUD_MODULES || [];
const INCLUDE_USERS_CRUD = window.APP_INCLUDE_USERS_CRUD !== false;

let activeModuleKey = CRUD_MODULES[0] ? CRUD_MODULES[0].key : null;
let moduleEditState = {};
let usersCache = [];
let logPage = 0;
const LOG_LIMIT = 50;

function showMessage(element, message) {
  element.textContent = message;
  element.classList.remove("hidden");
}

function hideMessage(element) {
  element.textContent = "";
  element.classList.add("hidden");
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.error && data.error.message ? data.error.message : "REQUEST_ERROR";
    throw new Error(message);
  }

  return data;
}

function setLoggedIn(isLoggedIn) {
  loginView.classList.toggle("hidden", isLoggedIn);
  adminView.classList.toggle("hidden", !isLoggedIn);
  logoutButton.classList.toggle("hidden", !isLoggedIn);
  usersSection.classList.toggle("hidden", !INCLUDE_USERS_CRUD);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "-";
}

function formatUser(id) {
  const user = usersCache.find((item) => item.id === id);
  return user ? user.email : "-";
}

function resetUserForm() {
  editingUserId.value = "";
  document.getElementById("userName").value = "";
  document.getElementById("userEmail").value = "";
  document.getElementById("userPassword").value = "";
  document.getElementById("userPassword").required = true;
  document.getElementById("userRole").value = "user";
  document.getElementById("userStatus").value = "activo";
  userSubmitButton.textContent = "Crear usuario";
  cancelUserEditButton.classList.add("hidden");
}

function fillUserForm(user) {
  editingUserId.value = user.id;
  document.getElementById("userName").value = user.name || "";
  document.getElementById("userEmail").value = user.email || "";
  document.getElementById("userPassword").value = "";
  document.getElementById("userPassword").required = false;
  document.getElementById("userRole").value = user.role || "user";
  document.getElementById("userStatus").value = user.status || "activo";
  userSubmitButton.textContent = "Guardar cambios";
  cancelUserEditButton.classList.remove("hidden");
  userForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderStats(data) {
  const items = [
    ["Usuarios", data.totalUsers],
    ["Activos", data.activeUsers],
    ["Admins", data.admins],
    ["Sesiones", data.activeSessions]
  ];

  stats.innerHTML = "";

  items.forEach((item) => {
    const div = document.createElement("div");
    div.className = "stat";
    div.innerHTML = "<span>" + item[0] + "</span><strong>" + item[1] + "</strong>";
    stats.appendChild(div);
  });
}

function renderUsers(users) {
  usersTable.innerHTML = "";

  users.forEach((user) => {
    const tr = document.createElement("tr");

    tr.innerHTML =
      "<td><span class='mono muted'>" + escapeHtml(user.id) + "</span></td>" +
      "<td>" + escapeHtml(user.name) + "</td>" +
      "<td>" + escapeHtml(user.email) + "</td>" +
      "<td>" + escapeHtml(user.role) + "</td>" +
      "<td>" + escapeHtml(user.status) + "</td>" +
      "<td>" + formatDate(user.created_at) + "</td>" +
      "<td>" + formatDate(user.updated_at) + "</td>" +
      "<td></td>";

    const actions = tr.querySelector("td:last-child");

    const editButton = document.createElement("button");
    editButton.className = "inline secondary";
    editButton.textContent = "Editar";
    editButton.onclick = () => fillUserForm(user);

    const deleteButton = document.createElement("button");
    deleteButton.className = "inline danger";
    deleteButton.textContent = "Eliminar";
    deleteButton.onclick = () => deleteUser(user);

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);
    usersTable.appendChild(tr);
  });
}

async function loadDashboard() {
  const me = await api("/api/auth/me");
  currentAdmin.textContent = "Sesion iniciada como: " + me.user.email;

  const dashboard = await api("/api/admin/dashboard");
  renderStats(dashboard.data);

  const users = await api("/api/users");
  usersCache = users.data || [];
  renderUsers(usersCache);

  renderModuleTabs();

  if (activeModuleKey) {
    await renderActiveModule();
  }
}

async function bootstrap() {
  try {
    await loadDashboard();
    setLoggedIn(true);
  } catch (error) {
    setLoggedIn(false);
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage(loginMessage);

  try {
    await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
      })
    });

    await loadDashboard();
    setLoggedIn(true);
  } catch (error) {
    showMessage(loginMessage, error.message);
  }
});

logoutButton.addEventListener("click", async () => {
  try {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
  } catch (error) {}

  setLoggedIn(false);
});

cancelUserEditButton.addEventListener("click", resetUserForm);

userForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage(userMessage);

  const id = editingUserId.value;

  const payload = {
    name: document.getElementById("userName").value,
    email: document.getElementById("userEmail").value,
    role: document.getElementById("userRole").value,
    status: document.getElementById("userStatus").value
  };

  const password = document.getElementById("userPassword").value;

  if (!id || password) {
    payload.password = password;
  }

  try {
    if (id) {
      await api("/api/users/" + id, { method: "PUT", body: JSON.stringify(payload) });
      showMessage(userMessage, "Usuario actualizado correctamente.");
    } else {
      await api("/api/users", { method: "POST", body: JSON.stringify(payload) });
      showMessage(userMessage, "Usuario creado correctamente.");
    }

    resetUserForm();
    await loadDashboard();
  } catch (error) {
    showMessage(userMessage, error.message);
  }
});

async function deleteUser(user) {
  if (!confirm("Eliminar usuario " + user.email + "?")) return;

  try {
    await api("/api/users/" + user.id, { method: "DELETE" });
    await loadDashboard();
  } catch (error) {
    alert(error.message);
  }
}

function renderModuleTabs() {
  moduleTabs.innerHTML = "";

  if (CRUD_MODULES.length === 0) {
    moduleContent.innerHTML = "<p>No hay modulos opcionales instalados.</p>";
    return;
  }

  CRUD_MODULES.forEach((mod) => {
    const button = document.createElement("button");
    button.textContent = mod.label;
    button.className = mod.key === activeModuleKey ? "active" : "";
    button.onclick = async () => {
      activeModuleKey = mod.key;
      renderModuleTabs();
      await renderActiveModule();
    };

    moduleTabs.appendChild(button);
  });
}

function getActiveModule() {
  return CRUD_MODULES.find((mod) => mod.key === activeModuleKey);
}

async function loadRelationOptions(mod) {
  const result = {};

  for (const field of mod.fields || []) {
    if (field.type === "relation" && field.relation) {
      const response = await api(field.relation.routePath);
      result[field.name] = response.data || [];
    }
  }

  return result;
}

function formatRelationValue(field, value, relationOptions) {
  const options = relationOptions[field.name] || [];
  const found = options.find((item) => String(item.id) === String(value));

  if (!found) return value || "";

  return found[field.relation.labelField] || found.name || found.id;
}

function shouldShowFieldInForm(field, isEditing) {
  if (field.readonly) return false;
  if (isEditing && field.editable === false) return false;
  if (!isEditing && field.createable === false) return false;
  return true;
}

function createFieldInput(field, value, relationOptions) {
  let input;

  if (field.type === "textarea") {
    input = document.createElement("textarea");
  } else if (field.type === "select") {
    input = document.createElement("select");

    (field.options || []).forEach((option) => {
      const opt = document.createElement("option");
      opt.value = option;
      opt.textContent = option;
      input.appendChild(opt);
    });
  } else if (field.type === "relation") {
    input = document.createElement("select");

    if (!field.required) {
      const empty = document.createElement("option");
      empty.value = "";
      empty.textContent = "Sin seleccion";
      input.appendChild(empty);
    }

    const options = relationOptions[field.name] || [];

    options.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = item[field.relation.labelField] || item.name || item.id;
      input.appendChild(opt);
    });
  } else {
    input = document.createElement("input");
    input.type = field.type || "text";
  }

  input.name = field.name;
  input.value = value ?? field.defaultValue ?? "";
  input.required = Boolean(field.required);

  if (field.type === "number" && field.minValue !== undefined && field.minValue !== null) {
    input.min = field.minValue;
  }

  return input;
}

async function renderActiveModule() {
  const mod = getActiveModule();

  if (!mod) {
    moduleContent.innerHTML = "<p>No hay modulo activo.</p>";
    return;
  }

  if (mod.special === "logs") {
    await renderLogsModule(mod);
    return;
  }

  if (mod.special === "clientHistory") {
    renderClientHistoryModule(mod);
    return;
  }

  const relationOptions = await loadRelationOptions(mod);
  const response = await api(mod.routePath);
  const items = response.data || [];
  const editingItem = moduleEditState[mod.key] || null;

  moduleContent.innerHTML = "";

  const title = document.createElement("h3");
  title.textContent = editingItem ? mod.label + " - Editando" : mod.label;
  moduleContent.appendChild(title);

  if (mod.allowCreate || editingItem) {
    const form = document.createElement("form");
    form.className = "module-grid";

    mod.fields.forEach((field) => {
      if (!shouldShowFieldInForm(field, Boolean(editingItem))) return;

      const wrapper = document.createElement("div");
      const label = document.createElement("label");
      label.textContent = field.label;
      wrapper.appendChild(label);
      wrapper.appendChild(createFieldInput(field, editingItem ? editingItem[field.name] : undefined, relationOptions));
      form.appendChild(wrapper);
    });

    const submitWrapper = document.createElement("div");
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.textContent = editingItem ? "Guardar cambios" : "Crear";
    submitWrapper.appendChild(submit);
    form.appendChild(submitWrapper);

    if (editingItem) {
      const cancelWrapper = document.createElement("div");
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "secondary";
      cancel.textContent = "Cancelar edicion";
      cancel.onclick = async () => {
        moduleEditState[mod.key] = null;
        await renderActiveModule();
      };
      cancelWrapper.appendChild(cancel);
      form.appendChild(cancelWrapper);
    }

    form.onsubmit = async (event) => {
      event.preventDefault();

      const formData = new FormData(form);
      const payload = {};

      mod.fields.forEach((field) => {
        if (!shouldShowFieldInForm(field, Boolean(editingItem))) return;
        payload[field.name] = formData.get(field.name);
      });

      try {
        if (editingItem) {
          await api(mod.routePath + "/" + editingItem.id, {
            method: "PUT",
            body: JSON.stringify(payload)
          });

          moduleEditState[mod.key] = null;
        } else {
          await api(mod.routePath, {
            method: "POST",
            body: JSON.stringify(payload)
          });
        }

        await renderActiveModule();
      } catch (error) {
        alert(error.message);
      }
    };

    moduleContent.appendChild(form);
  } else {
    const info = document.createElement("p");
    info.className = "muted";
    info.textContent = "Este modulo no permite creacion manual.";
    moduleContent.appendChild(info);
  }

  const wrap = document.createElement("div");
  wrap.className = "table-wrap";

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const tbody = document.createElement("tbody");

  const createdByHeader = mod.hideCreatedBy ? "" : "<th>Creado por</th>";

  thead.innerHTML =
    "<tr><th>ID</th>" +
    mod.fields.map((field) => "<th>" + escapeHtml(field.label) + "</th>").join("") +
    createdByHeader +
    "<th>Creado</th><th>Actualizado</th><th>Acciones</th></tr>";

  items.forEach((item) => {
    const tr = document.createElement("tr");

    const createdByCell = mod.hideCreatedBy ? "" : "<td>" + escapeHtml(formatUser(item.created_by)) + "</td>";

    tr.innerHTML =
      "<td><span class='mono'>" + escapeHtml(item.id) + "</span></td>" +
      mod.fields.map((field) => {
        const value = field.type === "relation"
          ? formatRelationValue(field, item[field.name], relationOptions)
          : item[field.name];

        return "<td>" + escapeHtml(value) + "</td>";
      }).join("") +
      createdByCell +
      "<td>" + formatDate(item.created_at) + "</td>" +
      "<td>" + formatDate(item.updated_at) + "</td>" +
      "<td></td>";

    const actions = tr.querySelector("td:last-child");

    if (mod.allowUpdate) {
      const editButton = document.createElement("button");
      editButton.className = "inline secondary";
      editButton.textContent = "Editar";
      editButton.onclick = async () => {
        moduleEditState[mod.key] = item;
        await renderActiveModule();
      };
      actions.appendChild(editButton);
    }

    if (Array.isArray(mod.actions)) {
      for (const action of mod.actions) {
        if (action.key === "convert_to_order") {
          const actionButton = document.createElement("button");
          actionButton.className = "inline action";
          actionButton.textContent = action.label;
          actionButton.onclick = async () => {
            if (!confirm("Convertir este carrito en orden?")) return;

            try {
              await api(mod.routePath + "/" + item.id + "/" + action.routeSuffix, {
                method: action.method || "POST",
                body: "{}"
              });

              await loadDashboard();
            } catch (error) {
              alert(error.message);
            }
          };

          actions.appendChild(actionButton);
        }
      }
    }

    if (mod.allowDelete) {
      const deleteButton = document.createElement("button");
      deleteButton.className = "inline danger";
      deleteButton.textContent = "Eliminar";
      deleteButton.onclick = () => deleteModuleItem(mod, item);
      actions.appendChild(deleteButton);
    }

    tbody.appendChild(tr);
  });

  table.appendChild(thead);
  table.appendChild(tbody);
  wrap.appendChild(table);
  moduleContent.appendChild(wrap);
}

async function renderLogsModule(mod) {
  const offset = logPage * LOG_LIMIT;
  const response = await api(mod.routePath + "?limit=" + LOG_LIMIT + "&offset=" + offset);
  const items = response.data || [];

  moduleContent.innerHTML = "";

  const title = document.createElement("h3");
  title.textContent = "Logs";
  moduleContent.appendChild(title);

  const pagination = document.createElement("div");
  pagination.className = "pagination";

  const prev = document.createElement("button");
  prev.className = "secondary";
  prev.textContent = "Anterior";
  prev.disabled = logPage === 0;
  prev.onclick = async () => {
    logPage = Math.max(0, logPage - 1);
    await renderLogsModule(mod);
  };

  const current = document.createElement("span");
  current.className = "muted";
  current.textContent = "Pagina " + (logPage + 1) + " - 50 movimientos";

  const next = document.createElement("button");
  next.className = "secondary";
  next.textContent = "Siguiente";
  next.disabled = items.length < LOG_LIMIT;
  next.onclick = async () => {
    logPage += 1;
    await renderLogsModule(mod);
  };

  pagination.appendChild(prev);
  pagination.appendChild(current);
  pagination.appendChild(next);
  moduleContent.appendChild(pagination);

  const wrap = document.createElement("div");
  wrap.className = "table-wrap";

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const tbody = document.createElement("tbody");

  thead.innerHTML = "<tr><th>ID</th><th>Fecha</th><th>Usuario</th><th>Accion</th><th>Entidad</th><th>ID entidad</th><th>Relaciones</th></tr>";

  items.forEach((item) => {
    const tr = document.createElement("tr");
    const detailsId = "log-rel-" + item.id;

    tr.innerHTML =
      "<td><span class='mono'>" + escapeHtml(item.id) + "</span></td>" +
      "<td>" + formatDate(item.created_at) + "</td>" +
      "<td>" + escapeHtml(formatUser(item.user_id)) + "</td>" +
      "<td>" + escapeHtml(item.action) + "</td>" +
      "<td>" + escapeHtml(item.entity) + "</td>" +
      "<td><span class='mono'>" + escapeHtml(item.entity_id) + "</span></td>" +
      "<td><button class='inline light' data-target='" + detailsId + "'>&gt;</button><pre id='" + detailsId + "' class='compact-json'>" + escapeHtml(JSON.stringify({ relations: item.relations, metadata: item.metadata }, null, 2)) + "</pre></td>";

    tbody.appendChild(tr);
  });

  table.appendChild(thead);
  table.appendChild(tbody);
  wrap.appendChild(table);
  moduleContent.appendChild(wrap);

  moduleContent.querySelectorAll("button[data-target]").forEach((button) => {
    button.onclick = () => {
      const el = document.getElementById(button.dataset.target);
      el.classList.toggle("open");
    };
  });
}

function renderClientHistoryModule(mod) {
  moduleContent.innerHTML = "";

  const title = document.createElement("h3");
  title.textContent = "Vista por cliente";
  moduleContent.appendChild(title);

  const form = document.createElement("form");
  form.className = "module-grid";

  form.innerHTML =
    "<div><label>ID cliente</label><input name='client_id' type='number' required /></div>" +
    "<div><button type='submit'>Buscar historial</button></div>";

  const result = document.createElement("div");
  result.id = "clientHistoryResult";

  form.onsubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const clientId = formData.get("client_id");

    try {
      const response = await api(mod.routePath + "/" + clientId);
      renderClientHistoryResult(result, response.data);
    } catch (error) {
      alert(error.message);
    }
  };

  moduleContent.appendChild(form);
  moduleContent.appendChild(result);
}

function renderClientHistoryResult(container, data) {
  const customer = data.customer;

  if (!customer) {
    container.innerHTML = "<div class='message'>Cliente no encontrado.</div>";
    return;
  }

  container.innerHTML = "";

  const box = document.createElement("div");
  box.className = "history-box";
  box.innerHTML =
    "<h3>Cliente #" + escapeHtml(customer.id) + "</h3>" +
    "<p><strong>" + escapeHtml(customer.name) + "</strong></p>" +
    "<p class='muted'>" + escapeHtml(customer.email || "") + " " + escapeHtml(customer.phone || "") + "</p>";

  container.appendChild(box);

  renderHistoryTable(container, "Ordenes", data.orders || []);
  renderHistoryTable(container, "Items de orden", data.orderItems || []);
  renderHistoryTable(container, "Pagos", data.payments || []);
  renderHistoryTable(container, "Ventas", data.sales || []);
  renderHistoryTable(container, "Documentos", data.documents || []);
}

function renderHistoryTable(container, title, rows) {
  const box = document.createElement("div");
  box.className = "history-box";

  const keys = rows[0] ? Object.keys(rows[0]) : [];

  box.innerHTML = "<h3>" + escapeHtml(title) + "</h3>";

  if (rows.length === 0) {
    box.innerHTML += "<p class='muted'>Sin registros.</p>";
    container.appendChild(box);
    return;
  }

  const wrap = document.createElement("div");
  wrap.className = "table-wrap";

  const table = document.createElement("table");
  table.innerHTML =
    "<thead><tr>" + keys.map((key) => "<th>" + escapeHtml(key) + "</th>").join("") + "</tr></thead>" +
    "<tbody>" +
    rows.map((row) => "<tr>" + keys.map((key) => "<td>" + escapeHtml(row[key]) + "</td>").join("") + "</tr>").join("") +
    "</tbody>";

  wrap.appendChild(table);
  box.appendChild(wrap);
  container.appendChild(box);
}

async function deleteModuleItem(mod, item) {
  if (!confirm("Eliminar registro ID " + item.id + "?")) return;

  try {
    await api(mod.routePath + "/" + item.id, {
      method: "DELETE"
    });

    await renderActiveModule();
  } catch (error) {
    alert(error.message);
  }
}

bootstrap();
*/});
}

module.exports = {
  generatedAdminHtml,
  generatedAdminJs
};
