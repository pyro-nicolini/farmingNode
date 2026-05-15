const form = document.getElementById("projectForm");
const result = document.getElementById("result");
const domainInputs = Array.from(document.querySelectorAll('input[name="domains"]'));

function getDeps(input) {
  return (input.dataset.depends || "")
    .split(",")
    .map((dep) => dep.trim())
    .filter(Boolean);
}

function getAnyDeps(input) {
  return (input.dataset.anyDepends || "")
    .split(",")
    .map((dep) => dep.trim())
    .filter(Boolean);
}

function getDomainRow(key) {
  return document.querySelector(`[data-domain-row="${key}"]`);
}

function getSelectedDomains() {
  return domainInputs
    .filter((input) => input.checked)
    .map((input) => input.value);
}

function buildRequirementText(input) {
  const deps = getDeps(input);
  const anyDeps = getAnyDeps(input);
  const parts = [];

  if (deps.length) {
    parts.push("requiere " + deps.join(", "));
  }

  if (anyDeps.length) {
    parts.push("requiere uno de " + anyDeps.join(", "));
  }

  return parts.join(" y ");
}

function ensureRequiredDependencies(input) {
  getDeps(input).forEach((dep) => {
    const depInput = domainInputs.find((item) => item.value === dep);

    if (depInput && !depInput.checked) {
      depInput.checked = true;
      ensureDomainRequirements(depInput);
    }
  });
}

function ensureAnyDependencySelection(input) {
  const anyDeps = getAnyDeps(input);

  if (anyDeps.length === 0) {
    return;
  }

  const hasSelectedAnyDep = anyDeps.some((dep) => {
    const depInput = domainInputs.find((item) => item.value === dep);
    return depInput?.checked;
  });

  if (hasSelectedAnyDep) {
    return;
  }

  const fallbackInput = domainInputs.find((item) => item.value === anyDeps[0]);

  if (fallbackInput && !fallbackInput.checked) {
    fallbackInput.checked = true;
    ensureDomainRequirements(fallbackInput);
  }
}

function ensureDomainRequirements(input) {
  ensureRequiredDependencies(input);
  ensureAnyDependencySelection(input);
}

function canUnlock(input, selected) {
  const deps = getDeps(input);
  const hasRequiredDeps = deps.every((dep) => selected.has(dep));

  return hasRequiredDeps;
}

function syncDomainGuards() {
  const selected = new Set(getSelectedDomains());

  domainInputs.forEach((input) => {
    const row = getDomainRow(input.value);
    const unlocked = canUnlock(input, selected);

    input.disabled = !unlocked && !input.checked;

    if (!unlocked && !input.checked) {
      row?.classList.add("opacity-50");
      row?.setAttribute("title", buildRequirementText(input));
    } else {
      row?.classList.remove("opacity-50");
      row?.removeAttribute("title");
    }
  });
}

function setPostgresBlockVisibility() {
  const type = document.getElementById("type").value;
  const postgresRequired = type === "backend" || type === "fullstack";

  ["postgresUser", "postgresPassword", "postgresHost", "postgresPort"].forEach((id) => {
    const input = document.getElementById(id);
    input.required = postgresRequired;
  });
}

domainInputs.forEach((input) => {
  input.addEventListener("change", () => {
    if (input.checked) {
      ensureDomainRequirements(input);
    }

    syncDomainGuards();
  });
});

document.getElementById("type").addEventListener("change", setPostgresBlockVisibility);

syncDomainGuards();
setPostgresBlockVisibility();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  syncDomainGuards();
  setPostgresBlockVisibility();

  const type = document.getElementById("type").value;
  const adminPassword = document.getElementById("adminPassword").value;
  const adminPasswordConfirm = document.getElementById("adminPasswordConfirm").value;

  if (adminPassword !== adminPasswordConfirm) {
    result.textContent = JSON.stringify(
      {
        ok: false,
        error: "Las passwords del administrador no coinciden"
      },
      null,
      2
    );
    return;
  }

  const payload = {
    projectName: document.getElementById("projectName").value,
    type,
    selectedModules: getSelectedDomains(),
    includeUsersCrud: document.getElementById("includeUsersCrud").checked,
    includeTests: document.getElementById("includeTests").checked,
    postgres: {
      user: document.getElementById("postgresUser").value,
      password: document.getElementById("postgresPassword").value,
      host: document.getElementById("postgresHost").value || "localhost",
      port: Number(document.getElementById("postgresPort").value || 5432)
    },
    admin: {
      email: document.getElementById("adminEmail").value,
      password: adminPassword
    }
  };

  result.textContent = "Generando proyecto modular...";

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    result.textContent = JSON.stringify(data, null, 2);

    if (!response.ok) {
      return;
    }

    if (type === "backend" || type === "fullstack") {
      result.textContent +=
        "\n\nSiguiente paso dentro del backend generado:\n" +
        "npm install\n" +
        "npm run setup\n" +
        "npm run dev\n\n" +
        "Documentacion modular:\n" +
        "http://localhost:4000/docs\n" +
        "http://localhost:4000/docs.json\n\n" +
        "Para eliminar la base local:\n" +
        "npm run kill:db\n";
    }
  } catch (error) {
    result.textContent = JSON.stringify(
      {
        ok: false,
        error: error.message
      },
      null,
      2
    );
  }
});
