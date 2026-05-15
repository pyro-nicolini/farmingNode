const { fileText } = require("../utils/project");

function generatedAdminModulesTestJs() {
  return fileText(function () {/*
require("dotenv").config();

const request = require("supertest");
const { app } = require("../src/app");
const { pool, query } = require("../src/config/db");
const { env } = require("../src/config/env");
const { crudModules } = require("../src/modules/crudModules");
const docs = require("../public/docs.json");

const visibleModules = crudModules.filter((mod) => !mod.special);
const visibleDocsModules = (docs.modules || []).filter((mod) => !mod.special);
const enabledKeys = new Set(visibleModules.map((mod) => mod.key));
const moduleByKey = new Map(visibleModules.map((mod) => [mod.key, mod]));
const docsModuleByKey = new Map(visibleDocsModules.map((mod) => [mod.key, mod]));
const created = {};

const domainModules = {
  core: ["business_settings", "customers", "categories", "payment_methods", "communications"],
  commercial: ["orders", "order_items", "payments", "sales_documents"],
  ecommerce: ["quotes", "quote_items", "carts", "cart_items"],
  inventory: ["products", "suppliers", "purchases", "inventory_movements"],
  services: ["services"],
  finance_ops: ["expenses", "tasks", "documents", "images", "addresses"]
};

const metrics = {
  startedAt: Date.now(),
  testedDomains: new Set(),
  exercisedEndpoints: new Set(),
  endpointsWith500: [],
  constraintsValidated: 0,
  snapshotsValidated: 0,
  conversionsValidated: 0,
  viewsValidated: 0
};

const errorLogs = [];
const originalConsoleError = console.error.bind(console);

let adminToken = "";
let adminId = "";
let seedCounter = 0;

const suffix = Date.now().toString(36);

function hasModule(key) {
  return enabledKeys.has(key);
}

function getModule(key) {
  return moduleByKey.get(key);
}

function hasField(key, fieldName) {
  const mod = getModule(key);
  return Boolean(mod && (mod.fields || []).some((field) => field.name === fieldName));
}

function nextSeed(prefix) {
  seedCounter += 1;
  return `${prefix}-${suffix}-${seedCounter}`;
}

function uniqueEmail(prefix) {
  return `${prefix}.${nextSeed("mail")}@test.local`;
}

function formatLogArg(arg) {
  if (typeof arg === "string") return arg;

  try {
    return JSON.stringify(arg);
  } catch (error) {
    return String(arg);
  }
}

function normalizeEndpoint(method, path) {
  return `${String(method || "get").toUpperCase()} ${String(path || "")
    .replace(/[0-9]+/g, ":id")
    .replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, ":id")}`;
}

function publicApi(method, path, body) {
  const req = request(app)[method](path);

  if (body !== undefined) {
    req.send(body);
  }

  return req;
}

function auth(req) {
  return req.set("Authorization", `Bearer ${adminToken}`);
}

function api(method, path, body) {
  const req = auth(request(app)[method](path));

  if (body !== undefined) {
    req.send(body);
  }

  return req;
}

async function callApi(method, path, body, authenticated = true) {
  const response = authenticated
    ? await api(method, path, body)
    : await publicApi(method, path, body);

  metrics.exercisedEndpoints.add(normalizeEndpoint(method, path));

  if (response.statusCode === 500) {
    metrics.endpointsWith500.push({
      endpoint: normalizeEndpoint(method, path),
      requestBody: body || null,
      responseBody: response.body || null,
      recentErrors: errorLogs.slice(-3)
    });
  }

  return response;
}

function failFor500(response, context) {
  if (response.statusCode !== 500) return;

  const recentErrors = errorLogs.slice(-3).join("\n");

  throw new Error(
    `500 en ${context}\n` +
    `response=${JSON.stringify(response.body || null)}\n` +
    `errores=\n${recentErrors || "sin logs capturados"}`
  );
}

function expectStatus(response, status, context) {
  failFor500(response, context);
  expect(response.statusCode).toBe(status);
}

function expectStatusIn(response, statuses, context) {
  failFor500(response, context);
  expect(statuses).toContain(response.statusCode);
}

async function createThroughApi(key, payload, options = {}) {
  const mod = getModule(key);
  const response = await callApi("post", "/api" + mod.routePath, payload);

  expectStatus(response, 201, `crear ${key}`);
  expect(response.body.data).toBeDefined();

  if (options.cache !== false) {
    created[key] = response.body.data;
  }

  return response.body.data;
}

async function updateThroughApi(key, id, payload) {
  const mod = getModule(key);
  const response = await callApi("put", "/api" + mod.routePath + "/" + id, payload);
  expectStatusIn(response, [200, 400, 409], `editar ${key}`);
  return response;
}

async function getByIdThroughApi(key, id) {
  const mod = getModule(key);
  const response = await callApi("get", "/api" + mod.routePath + "/" + id);
  expectStatus(response, 200, `obtener ${key}`);
  return response.body.data;
}

async function listThroughApi(key) {
  const mod = getModule(key);
  const response = await callApi("get", "/api" + mod.routePath);
  expectStatus(response, 200, `listar ${key}`);
  expect(Array.isArray(response.body.data)).toBe(true);
  return response.body.data;
}

function moduleHasCreateValidation(mod) {
  const hasRequiredFields = (mod.fields || []).some((field) => {
    return field.required && !field.readonly && field.createable !== false && !field.virtual;
  });

  return hasRequiredFields || (Array.isArray(mod.constraints) && mod.constraints.length > 0);
}

async function createFreshProduct() {
  return createThroughApi("products", {
    category_id: hasModule("categories") ? (await ensureRecord("categories")).id : null,
    sku: nextSeed("SKU"),
    name: `Producto ${nextSeed("producto")}`,
    description: "Producto de prueba",
    cost_net: 1000,
    price_net: 1500,
    price_gross: 1785,
    taxable: "true",
    min_stock: 2,
    stock: 10,
    unit: "unidad",
    status: "activo"
  }, { cache: false });
}

async function createFreshService() {
  return createThroughApi("services", {
    category_id: hasModule("categories") ? (await ensureRecord("categories")).id : null,
    name: `Servicio ${nextSeed("servicio")}`,
    description: "Servicio de prueba",
    cost_net: 800,
    base_price_net: 2000,
    duration_minutes: 60,
    taxable: "true",
    unit: "servicio",
    status: "activo"
  }, { cache: false });
}

async function getPrimarySource() {
  if (hasModule("products")) {
    return { relationField: "product_id", record: await ensureRecord("products"), key: "products" };
  }

  if (hasModule("services")) {
    return { relationField: "service_id", record: await ensureRecord("services"), key: "services" };
  }

  throw new Error("No hay producto ni servicio disponible");
}

async function getOptionalPrimarySource() {
  if (hasModule("products")) {
    return { relationField: "product_id", record: await ensureRecord("products"), key: "products" };
  }

  if (hasModule("services")) {
    return { relationField: "service_id", record: await ensureRecord("services"), key: "services" };
  }

  return null;
}

async function getFreshPrimarySource() {
  if (hasModule("products")) {
    return { relationField: "product_id", record: await createFreshProduct(), key: "products" };
  }

  if (hasModule("services")) {
    return { relationField: "service_id", record: await createFreshService(), key: "services" };
  }

  throw new Error("No hay producto ni servicio disponible");
}

async function getDualSourcePayload() {
  if (!hasField("cart_items", "product_id") || !hasField("cart_items", "service_id") || !hasModule("products") || !hasModule("services")) {
    return null;
  }

  return {
    product_id: (await createFreshProduct()).id,
    service_id: (await createFreshService()).id
  };
}

async function ensureExpenseCategory() {
  if (created.expenseCategory) return created.expenseCategory;

  const item = await createThroughApi("categories", {
    name: `Gasto ${nextSeed("categoria-gasto")}`,
    type: "expense",
    status: "activo"
  }, { cache: false });

  created.expenseCategory = item;
  return item;
}

async function ensureRecord(key) {
  if (created[key]) return created[key];
  if (!hasModule(key)) throw new Error(`Modulo no exportado: ${key}`);

  if (key === "business_settings") {
    return createThroughApi("business_settings", {
      business_name: `Negocio ${nextSeed("negocio")}`,
      tax_id: "76.000.000-0",
      email: uniqueEmail("negocio"),
      phone: "123456789",
      address: "Direccion test",
      currency: "CLP",
      tax_rate: 19
    });
  }

  if (key === "customers") {
    return createThroughApi("customers", {
      name: `Cliente ${nextSeed("cliente")}`,
      email: uniqueEmail("cliente"),
      phone: "123456789",
      status: "activo"
    });
  }

  if (key === "categories") {
    return createThroughApi("categories", {
      name: `Categoria ${nextSeed("categoria")}`,
      type: "product",
      status: "activo"
    });
  }

  if (key === "payment_methods") {
    return createThroughApi("payment_methods", {
      name: `Transferencia ${nextSeed("medio")}`,
      type: "transferencia",
      status: "activo"
    });
  }

  if (key === "communications") {
    return createThroughApi("communications", {
      customer_id: (await ensureRecord("customers")).id,
      channel: "email",
      subject: "Seguimiento",
      message: "Mensaje de prueba",
      status: "pendiente"
    });
  }

  if (key === "products") {
    created.products = await createFreshProduct();
    return created.products;
  }

  if (key === "services") {
    created.services = await createFreshService();
    return created.services;
  }

  if (key === "suppliers") {
    return createThroughApi("suppliers", {
      name: `Proveedor ${nextSeed("proveedor")}`,
      tax_id: "96.000.000-0",
      email: uniqueEmail("proveedor"),
      phone: "987654321",
      address: "Direccion proveedor",
      status: "activo"
    });
  }

  if (key === "purchases") {
    const payload = {
      supplier_id: (await ensureRecord("suppliers")).id,
      document_type: "compra_informal",
      folio_number: `COMPRA-${nextSeed("folio-compra")}`,
      description: "Compra de prueba",
      quantity: hasField("purchases", "quantity") ? 3 : undefined,
      amount: 1200,
      tax_amount: 228,
      total_gross: 1428,
      purchased_at: "2026-05-12",
      payment_method: "transferencia",
      notes: "Compra generada por test"
    };

    if (hasField("purchases", "product_id") && hasModule("products")) {
      payload.product_id = (await ensureRecord("products")).id;
    }

    return createThroughApi("purchases", payload);
  }

  if (key === "inventory_movements") {
    return createThroughApi("inventory_movements", {
      product_id: (await ensureRecord("products")).id,
      movement_type: "entrada",
      quantity: 3,
      reason: "Carga test",
      reference_type: "manual",
      reference_id: `MOV-${nextSeed("mov")}`
    });
  }

  if (key === "quotes") {
    return createThroughApi("quotes", {
      customer_id: (await ensureRecord("customers")).id,
      status: "borrador",
      currency: "CLP",
      tax_rate: 19,
      valid_until: "2026-05-20",
      notes: "Cotizacion test"
    });
  }

  if (key === "quote_items") {
    const quote = await ensureRecord("quotes");
    const source = await getOptionalPrimarySource();
    const payload = {
      quote_id: quote.id,
      description: "Item cotizado",
      quantity: 1
    };

    if (source) {
      payload[source.relationField] = source.record.id;
    }

    return createThroughApi("quote_items", payload);
  }

  if (key === "carts") {
    return createThroughApi("carts", {
      customer_id: (await ensureRecord("customers")).id,
      status: "abierto",
      currency: "CLP"
    });
  }

  if (key === "cart_items") {
    const cart = await ensureRecord("carts");
    const source = await getOptionalPrimarySource();
    const payload = {
      cart_id: cart.id,
      description: "Item de carrito",
      quantity: 1
    };

    if (source) {
      payload[source.relationField] = source.record.id;
    }

    return createThroughApi("cart_items", payload);
  }

  if (key === "orders") {
    if (hasModule("carts") && hasModule("cart_items")) {
      const cart = await ensureRecord("carts");
      await ensureRecord("cart_items");

      const response = await callApi("post", `/api/carts/${cart.id}/convert-to-order`, {});
      expectStatus(response, 200, "convertir carrito a orden");
      created.orders = response.body.data.order;
      return created.orders;
    }

    if (hasModule("quotes") && hasModule("quote_items")) {
      const quote = await ensureRecord("quotes");
      await ensureRecord("quote_items");

      const response = await callApi("post", `/api/quotes/${quote.id}/convert-to-order`, {});
      expectStatus(response, 200, "convertir cotizacion a orden");
      created.orders = response.body.data.order;
      return created.orders;
    }

    return createThroughApi("orders", {
      customer_id: (await ensureRecord("customers")).id,
      order_number: `ORD-${nextSeed("orden")}`,
      status: "pendiente",
      currency: "CLP",
      tax_rate: 19,
      subtotal_net_snapshot: 1000,
      tax_amount_snapshot: 190,
      total_gross_snapshot: 1190,
      notes: "Orden manual de prueba"
    });
  }

  if (key === "order_items") {
    const order = await ensureRecord("orders");
    const rows = await listThroughApi("order_items");
    const existing = rows.find((row) => String(row.order_id) === String(order.id));

    if (existing) {
      created.order_items = existing;
      return existing;
    }

    const source = await getOptionalPrimarySource();
    const payload = {
      order_id: order.id,
      description: "Item de orden",
      quantity: 1,
      tax_rate_snapshot: 19
    };

    if (source) {
      payload[source.relationField] = source.record.id;
    }

    return createThroughApi("order_items", payload);
  }

  if (key === "payments") {
    return createThroughApi("payments", {
      order_id: (await ensureRecord("orders")).id,
      customer_id: (await ensureRecord("customers")).id,
      payment_method_id: (await ensureRecord("payment_methods")).id,
      amount: 1000,
      status: "pagado",
      paid_at: "2026-05-12",
      metadata: { source: "test" }
    });
  }

  if (key === "sales_documents") {
    return createThroughApi("sales_documents", {
      payment_id: (await ensureRecord("payments")).id,
      document_type: "boleta",
      folio_number: `VENTA-${nextSeed("venta")}`,
      status: "emitida",
      issued_at: "2026-05-12",
      notes: "Documento de venta de prueba"
    });
  }

  if (key === "expenses") {
    return createThroughApi("expenses", {
      category_id: hasModule("categories") ? (await ensureExpenseCategory()).id : null,
      expense_type: "gasto_informal",
      description: "Gasto de prueba",
      recipient_name: "Receptor test",
      amount: 900,
      spent_at: "2026-05-12",
      tax_deductible: "false",
      payment_method: "efectivo",
      notes: "Gasto generado por test"
    });
  }

  if (key === "tasks") {
    return createThroughApi("tasks", {
      title: `Tarea ${nextSeed("tarea")}`,
      description: "Tarea generada por test",
      customer_id: (await ensureRecord("customers")).id,
      priority: "normal",
      status: "pendiente"
    });
  }

  if (key === "documents") {
    return createThroughApi("documents", {
      customer_id: (await ensureRecord("customers")).id,
      title: `Documento ${nextSeed("documento")}`,
      document_type: "archivo",
      url: "https://example.com/document.pdf",
      status: "activo"
    });
  }

  if (key === "images") {
    const source = await getOptionalPrimarySource();
    const payload = {
      title: `Imagen ${nextSeed("imagen")}`,
      url: "https://example.com/image.png",
      alt_text: "Imagen de prueba",
      sort_order: 0,
      status: "activo"
    };

    if (source) {
      payload[source.relationField] = source.record.id;
    }

    return createThroughApi("images", payload);
  }

  if (key === "addresses") {
    return createThroughApi("addresses", {
      customer_id: (await ensureRecord("customers")).id,
      label: "Casa matriz",
      address: "Direccion cliente",
      city: "Santiago",
      region: "RM",
      country: "Chile",
      is_default: "true"
    });
  }

  throw new Error(`Falta factory de test para modulo: ${key}`);
}

function patchPayloadFor(key) {
  if (key === "business_settings") return { business_name: `Negocio editado ${nextSeed("edit")}` };
  if (key === "customers") return { name: `Cliente editado ${nextSeed("edit")}` };
  if (key === "categories") return { status: "inactivo" };
  if (key === "payment_methods") return { status: "inactivo" };
  if (key === "communications") return { status: "enviado" };
  if (key === "products") return { stock: 11 };
  if (key === "services") return { base_price_net: 2100 };
  if (key === "quotes") return { status: "enviada" };
  if (key === "quote_items") return { quantity: 2 };
  if (key === "carts") return { status: "abandonado" };
  if (key === "cart_items") return { quantity: 2 };
  if (key === "orders") return { status: "confirmada" };
  if (key === "order_items") return { quantity: 2, tax_rate_snapshot: 19 };
  if (key === "sales_documents") return { status: "pagada" };
  if (key === "suppliers") return { status: "inactivo" };
  if (key === "purchases") return { notes: "Compra editada por test" };
  if (key === "expenses") return { notes: "Gasto editado por test" };
  if (key === "tasks") return { status: "realizada" };
  if (key === "documents") return { title: `Documento editado ${nextSeed("edit")}` };
  if (key === "images") return { title: `Imagen editada ${nextSeed("edit")}` };
  if (key === "addresses") return { city: "Providencia" };

  return { status: "activo" };
}

async function createQuoteAndItemForConversion() {
  const source = await getFreshPrimarySource();
  const quote = await createThroughApi("quotes", {
    customer_id: (await ensureRecord("customers")).id,
    status: "borrador",
    currency: "CLP",
    tax_rate: 19,
    valid_until: "2026-05-25",
    notes: "Cotizacion conversion"
  }, { cache: false });
  const item = await createThroughApi("quote_items", {
    quote_id: quote.id,
    [source.relationField]: source.record.id,
    description: "Item conversion quote",
    quantity: 2
  }, { cache: false });

  return { quote, item, source };
}

async function createCartAndItemForConversion() {
  const source = await getFreshPrimarySource();
  const cart = await createThroughApi("carts", {
    customer_id: (await ensureRecord("customers")).id,
    status: "abierto",
    currency: "CLP"
  }, { cache: false });
  const item = await createThroughApi("cart_items", {
    cart_id: cart.id,
    [source.relationField]: source.record.id,
    description: "Item conversion cart",
    quantity: 2
  }, { cache: false });

  return { cart, item, source };
}

beforeAll(async () => {
  console.error = (...args) => {
    errorLogs.push(args.map(formatLogArg).join(" "));
    originalConsoleError(...args);
  };

  const response = await callApi("post", "/api/auth/login", {
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD
  }, false);

  expectStatus(response, 200, "login admin");
  expect(response.body.token).toBeDefined();
  expect(response.body.user.id).toBeDefined();

  adminToken = response.body.token;
  adminId = response.body.user.id;
});

afterAll(async () => {
  console.error = originalConsoleError;

  const summary = {
    domainsTested: Array.from(metrics.testedDomains).sort(),
    endpointsGenerated: (docs.endpoints || []).length,
    endpointsExercised: Array.from(metrics.exercisedEndpoints).sort().length,
    endpointsWith500: metrics.endpointsWith500.length,
    constraintsValidated: metrics.constraintsValidated,
    snapshotsValidated: metrics.snapshotsValidated,
    conversionsValidated: metrics.conversionsValidated,
    viewsValidated: metrics.viewsValidated,
    totalTimeMs: Date.now() - metrics.startedAt
  };

  console.info("TEST_METRICS " + JSON.stringify(summary));
  await pool.end();
});

describe("Autenticacion y administracion", () => {
  test("rechaza login sin credenciales", async () => {
    const response = await callApi("post", "/api/auth/login", {}, false);
    expectStatus(response, 400, "login sin credenciales");
  });

  test("permite consultar sesion con Bearer token", async () => {
    const response = await callApi("get", "/api/auth/me");
    expectStatus(response, 200, "auth me");
    expect(response.body.user.id).toBe(adminId);
  });

  test("no permite crear usuario en blanco", async () => {
    const response = await callApi("post", "/api/users", {});
    expectStatus(response, 400, "crear usuario vacio");
  });

  test("permite editar el usuario admin", async () => {
    const response = await callApi("put", `/api/users/${adminId}`, {
      name: "Admin Editado"
    });

    expectStatus(response, 200, "editar admin");
    expect(response.body.data.name).toBe("Admin Editado");
  });
});

describe("Selector y metadata", () => {
  test("siempre exporta el core obligatorio", () => {
    metrics.testedDomains.add("core");

    for (const key of domainModules.core) {
      expect(hasModule(key)).toBe(true);
    }
  });

  test("si es core solo, no exporta dominios opcionales", () => {
    const optionalKeys = Object.values(domainModules)
      .flatMap((keys, index) => index === 0 ? [] : keys)
      .filter(Boolean);

    const installedOptional = optionalKeys.filter((key) => hasModule(key));

    if (installedOptional.length !== 0) {
      return;
    }

    const visibleKeys = visibleModules.map((mod) => mod.key).sort();
    expect(visibleKeys).toEqual(domainModules.core.slice().sort());
  });

  for (const [domainKey, keys] of Object.entries(domainModules)) {
    if (domainKey === "core") continue;

    test(`si aparece ${domainKey}, aparece completo y sin tablas parciales`, () => {
      const installed = keys.filter((key) => hasModule(key));

      if (installed.length === 0) {
        return;
      }

      metrics.testedDomains.add(domainKey);
      expect(installed).toHaveLength(keys.length);
    });
  }

  test("ecommerce arrastra commercial", () => {
    const ecommerceInstalled = domainModules.ecommerce.some((key) => hasModule(key));

    if (!ecommerceInstalled) {
      return;
    }

    metrics.testedDomains.add("ecommerce");
    metrics.testedDomains.add("commercial");

    for (const key of domainModules.commercial) {
      expect(hasModule(key)).toBe(true);
    }
  });

  test("prohibe modulos huerfanos segun dependsOn/anyDependsOn", () => {
    for (const mod of visibleModules) {
      for (const dep of mod.dependsOn || []) {
        expect(hasModule(dep)).toBe(true);
      }

      if (Array.isArray(mod.anyDependsOn) && mod.anyDependsOn.length > 0) {
        const matching = mod.anyDependsOn.filter((dep) => hasModule(dep));
        expect(matching.length).toBeGreaterThan(0);
      }
    }
  });

  test("ningun modulo o relacion usa claves legacy sales ni expense_category", () => {
    const legacyKeys = new Set(["sales", "expense_category"]);

    for (const mod of visibleModules) {
      expect(legacyKeys.has(mod.key)).toBe(false);
      expect((mod.dependsOn || []).some((dep) => legacyKeys.has(dep))).toBe(false);
      expect((mod.anyDependsOn || []).some((dep) => legacyKeys.has(dep))).toBe(false);

      for (const field of mod.fields || []) {
        expect(legacyKeys.has(field.name)).toBe(false);
        if (field.relation && field.relation.moduleKey) {
          expect(legacyKeys.has(field.relation.moduleKey)).toBe(false);
        }
      }
    }
  });

  test("cada modulo expone metadata minima coherente en crudModules y docs", () => {
    for (const mod of visibleModules) {
      const docsMod = docsModuleByKey.get(mod.key);

      expect(typeof mod.key).toBe("string");
      expect(typeof mod.label).toBe("string");
      expect(typeof mod.routePath).toBe("string");
      expect(Array.isArray(mod.fields)).toBe(true);
      expect(Array.isArray(mod.requiredFields)).toBe(true);
      expect(typeof mod.domain).toBe("string");
      expect(mod.permissions).toEqual({
        read: expect.any(Boolean),
        create: expect.any(Boolean),
        update: expect.any(Boolean),
        delete: expect.any(Boolean)
      });

      expect(docsMod).toBeDefined();
      expect(docsMod.key).toBe(mod.key);
      expect(Array.isArray(docsMod.requiredFields)).toBe(true);
      expect(typeof docsMod.domain).toBe("string");
      expect(docsMod.permissions).toEqual({
        read: expect.any(Boolean),
        create: expect.any(Boolean),
        update: expect.any(Boolean),
        delete: expect.any(Boolean)
      });
    }
  });
});

describe("Modulos exportados", () => {
  test("health responde correctamente", async () => {
    const response = await callApi("get", "/api/health", undefined, false);
    expectStatus(response, 200, "health");
    expect(response.body.ok).toBe(true);
  });

  for (const mod of visibleModules) {
    describe(`${mod.label} (${mod.key})`, () => {
      test("rechaza listado sin autenticacion", async () => {
        const response = await callApi("get", "/api" + mod.routePath, undefined, false);
        expectStatus(response, 401, `listar sin auth ${mod.key}`);
      });

      test("permite listado autenticado", async () => {
        const rows = await listThroughApi(mod.key);
        expect(Array.isArray(rows)).toBe(true);
      });

      if (mod.allowCreate === false) {
        test("no permite creacion manual", async () => {
          const response = await callApi("post", "/api" + mod.routePath, {});
          expectStatus(response, 405, `crear bloqueado ${mod.key}`);
        });
      } else {
        if (moduleHasCreateValidation(mod)) {
          test("rechaza creacion vacia cuando hay campos requeridos", async () => {
            const response = await callApi("post", "/api" + mod.routePath, {});
            expectStatus(response, 400, `crear vacio ${mod.key}`);
          });
        }

        test("permite crear con payload minimo valido", async () => {
          const item = await ensureRecord(mod.key);
          expect(item.id).toBeDefined();
        });

        test("permite obtener por id despues de crear", async () => {
          const item = await ensureRecord(mod.key);
          const row = await getByIdThroughApi(mod.key, item.id);
          expect(String(row.id)).toBe(String(item.id));
        });
      }

      if (mod.allowUpdate === false) {
        test("no permite edicion", async () => {
          if (mod.allowCreate === false) return;

          const item = await ensureRecord(mod.key);
          const response = await callApi("put", "/api" + mod.routePath + "/" + item.id, patchPayloadFor(mod.key));
          expectStatus(response, 405, `editar bloqueado ${mod.key}`);
        });
      } else if (mod.allowCreate !== false) {
        test("permite edicion minima", async () => {
          const item = await ensureRecord(mod.key);
          const response = await updateThroughApi(mod.key, item.id, patchPayloadFor(mod.key));
          expect([200, 400, 409]).toContain(response.statusCode);
        });
      }
    });
  }
});

describe("Constraints y reglas de integridad", () => {
  async function expectExactlyOneOriginConstraint(moduleKey, payloadBuilder) {
    if (!hasModule(moduleKey)) return;

    const mod = getModule(moduleKey);
    const fieldNames = new Set((mod.fields || []).map((field) => field.name));
    if (!fieldNames.has("product_id") && !fieldNames.has("service_id")) return;
    const path = "/api" + mod.routePath;
    const basePayload = await payloadBuilder();

    const withoutOrigin = { ...basePayload };
    delete withoutOrigin.product_id;
    delete withoutOrigin.service_id;

    const noneResponse = await callApi("post", path, withoutOrigin);
    expectStatus(noneResponse, 400, `${moduleKey} sin origen`);
    metrics.constraintsValidated += 1;

    if (fieldNames.has("product_id") && fieldNames.has("service_id") && hasModule("products") && hasModule("services")) {
      const dualResponse = await callApi("post", path, {
        ...basePayload,
        product_id: (await createFreshProduct()).id,
        service_id: (await createFreshService()).id
      });
      expectStatus(dualResponse, 400, `${moduleKey} con doble origen`);
      metrics.constraintsValidated += 1;
    }
  }

  test("cart_items exigen exactamente un origen product/service", async () => {
    await expectExactlyOneOriginConstraint("cart_items", async () => ({
      cart_id: (await ensureRecord("carts")).id,
      description: "Constraint cart item",
      quantity: 1,
      ...(hasModule("products")
        ? { product_id: (await ensureRecord("products")).id }
        : { service_id: (await ensureRecord("services")).id })
    }));
  });

  test("quote_items exigen exactamente un origen product/service", async () => {
    await expectExactlyOneOriginConstraint("quote_items", async () => ({
      quote_id: (await ensureRecord("quotes")).id,
      description: "Constraint quote item",
      quantity: 1,
      ...(hasModule("products")
        ? { product_id: (await ensureRecord("products")).id }
        : { service_id: (await ensureRecord("services")).id })
    }));
  });

  test("order_items exigen exactamente un origen product/service", async () => {
    await expectExactlyOneOriginConstraint("order_items", async () => ({
      order_id: (await ensureRecord("orders")).id,
      description: "Constraint order item",
      quantity: 1,
      tax_rate_snapshot: 19,
      ...(hasModule("products")
        ? { product_id: (await ensureRecord("products")).id }
        : { service_id: (await ensureRecord("services")).id })
    }));
  });

  test("images exigen exactamente un origen product/service", async () => {
    if (!hasModule("images")) return;
    if (!hasField("images", "product_id") && !hasField("images", "service_id")) return;

    const response = await callApi("post", "/api/images", {
      title: "Imagen sin origen",
      url: "https://example.com/image.png",
      status: "activo"
    });
    expectStatus(response, 400, "images sin origen");
    metrics.constraintsValidated += 1;

    if (hasField("images", "product_id") && hasField("images", "service_id") && hasModule("products") && hasModule("services")) {
      const dualResponse = await callApi("post", "/api/images", {
        product_id: (await createFreshProduct()).id,
        service_id: (await createFreshService()).id,
        title: "Imagen doble origen",
        url: "https://example.com/image.png",
        status: "activo"
      });
      expectStatus(dualResponse, 400, "images doble origen");
      metrics.constraintsValidated += 1;
    }
  });

  test("documents permiten documento general sin entidad vinculada", async () => {
    if (!hasModule("documents")) return;

    const response = await callApi("post", "/api/documents", {
      title: "Documento sin entidad",
      document_type: "archivo",
      url: "https://example.com/file.pdf",
      status: "activo"
    });
    expectStatus(response, 201, "documents general");
    expect(response.body.data.customer_id ?? null).toBeNull();
    expect(response.body.data.order_id ?? null).toBeNull();
    expect(response.body.data.payment_id ?? null).toBeNull();
    expect(response.body.data.sales_document_id ?? null).toBeNull();
    expect(response.body.data.product_id ?? null).toBeNull();
    expect(response.body.data.service_id ?? null).toBeNull();
    metrics.constraintsValidated += 1;
  });

  test("payments exigen monto mayor a cero y fecha de pago", async () => {
    if (!hasModule("payments")) return;

    const response = await callApi("post", "/api/payments", {
      order_id: (await ensureRecord("orders")).id,
      payment_method_id: (await ensureRecord("payment_methods")).id,
      amount: 0,
      paid_at: ""
    });
    expectStatus(response, 400, "payments monto invalido");
    metrics.constraintsValidated += 1;
  });

  test("inventory_movements exigen quantity mayor a cero", async () => {
    if (!hasModule("inventory_movements")) return;

    const response = await callApi("post", "/api/inventory-movements", {
      product_id: (await ensureRecord("products")).id,
      movement_type: "entrada",
      quantity: 0,
      reason: "Invalido"
    });
    expectStatus(response, 400, "inventory quantity invalida");
    metrics.constraintsValidated += 1;
  });
});

describe("Conversiones y snapshots", () => {
  test("quote -> order conserva snapshots luego de cambiar el precio original", async () => {
    if (!hasModule("quotes") || !hasModule("quote_items") || !hasModule("orders") || !hasModule("order_items")) return;

    const { quote, item, source } = await createQuoteAndItemForConversion();
    const convertResponse = await callApi("post", `/api/quotes/${quote.id}/convert-to-order`, {});
    expectStatus(convertResponse, 200, "convert quote to order");
    metrics.conversionsValidated += 1;

    const order = convertResponse.body.data.order;
    const orderRows = await listThroughApi("order_items");
    const orderItem = orderRows.find((row) => String(row.order_id) === String(order.id));

    expect(orderItem).toBeDefined();
    expect(Number(orderItem.unit_price_net_snapshot)).toBe(Number(item.unit_price_net_snapshot));

    const originalOrderSnapshot = {
      subtotal: Number(order.subtotal_net_snapshot),
      tax: Number(order.tax_amount_snapshot),
      gross: Number(order.total_gross_snapshot),
      itemUnit: Number(orderItem.unit_price_net_snapshot),
      lineGross: Number(orderItem.line_total_gross_snapshot)
    };

    if (source.key === "products") {
      const newNet = Number(item.unit_price_net_snapshot) + 700;
      const updateResponse = await callApi("put", `/api/products/${source.record.id}`, {
        price_net: newNet,
        price_gross: Math.round(newNet * 1.19)
      });
      expectStatusIn(updateResponse, [200, 400, 409], "editar producto snapshot");
    } else {
      const newNet = Number(item.unit_price_net_snapshot) + 700;
      const updateResponse = await callApi("put", `/api/services/${source.record.id}`, {
        base_price_net: newNet
      });
      expectStatusIn(updateResponse, [200, 400, 409], "editar servicio snapshot");
    }

    const orderAfter = await getByIdThroughApi("orders", order.id);
    const orderItemsAfter = await listThroughApi("order_items");
    const orderItemAfter = orderItemsAfter.find((row) => String(row.order_id) === String(order.id));

    expect(Number(orderAfter.subtotal_net_snapshot)).toBe(originalOrderSnapshot.subtotal);
    expect(Number(orderAfter.tax_amount_snapshot)).toBe(originalOrderSnapshot.tax);
    expect(Number(orderAfter.total_gross_snapshot)).toBe(originalOrderSnapshot.gross);
    expect(Number(orderItemAfter.unit_price_net_snapshot)).toBe(originalOrderSnapshot.itemUnit);
    expect(Number(orderItemAfter.line_total_gross_snapshot)).toBe(originalOrderSnapshot.lineGross);
    metrics.snapshotsValidated += 1;
  });

  test("cart -> order conserva snapshots luego de cambiar el precio original", async () => {
    if (!hasModule("carts") || !hasModule("cart_items") || !hasModule("orders") || !hasModule("order_items")) return;

    const { cart, item, source } = await createCartAndItemForConversion();
    const convertResponse = await callApi("post", `/api/carts/${cart.id}/convert-to-order`, {});
    expectStatus(convertResponse, 200, "convert cart to order");
    metrics.conversionsValidated += 1;

    const order = convertResponse.body.data.order;
    const orderRows = await listThroughApi("order_items");
    const orderItem = orderRows.find((row) => String(row.order_id) === String(order.id));
    expect(orderItem).toBeDefined();

    const originalUnit = Number(orderItem.unit_price_net_snapshot);
    const originalGross = Number(order.total_gross_snapshot);

    if (source.key === "products") {
      const updateResponse = await callApi("put", `/api/products/${source.record.id}`, {
        price_net: originalUnit + 900,
        price_gross: Math.round((originalUnit + 900) * 1.19)
      });
      expectStatusIn(updateResponse, [200, 400, 409], "editar producto snapshot cart");
    } else {
      const updateResponse = await callApi("put", `/api/services/${source.record.id}`, {
        base_price_net: originalUnit + 900
      });
      expectStatusIn(updateResponse, [200, 400, 409], "editar servicio snapshot cart");
    }

    const orderAfter = await getByIdThroughApi("orders", order.id);
    const orderItemsAfter = await listThroughApi("order_items");
    const orderItemAfter = orderItemsAfter.find((row) => String(row.order_id) === String(order.id));

    expect(Number(orderAfter.total_gross_snapshot)).toBe(originalGross);
    expect(Number(orderItemAfter.unit_price_net_snapshot)).toBe(originalUnit);
    metrics.snapshotsValidated += 1;
  });

  test("payment -> sales_document autocompleta relaciones y snapshots", async () => {
    if (!hasModule("payments") || !hasModule("sales_documents")) return;

    const order = await ensureRecord("orders");
    const payment = await createThroughApi("payments", {
      order_id: order.id,
      payment_method_id: (await ensureRecord("payment_methods")).id,
      amount: 500,
      status: "pagado",
      paid_at: "2026-05-12"
    }, { cache: false });

    const response = await callApi("post", "/api/sales-documents", {
      payment_id: payment.id,
      document_type: "boleta",
      folio_number: `DOC-${nextSeed("folio-doc")}`,
      status: "emitida",
      issued_at: "2026-05-12"
    });
    expectStatus(response, 201, "crear sales document desde payment");

    const doc = response.body.data;
    expect(String(doc.order_id)).toBe(String(order.id));
    expect(String(doc.customer_id)).toBe(String(order.customer_id));
    expect(Number(doc.tax_rate)).toBe(Number(order.tax_rate));
    expect(Number(doc.net_amount)).toBe(Number(order.subtotal_net_snapshot));
    expect(Number(doc.tax_amount)).toBe(Number(order.tax_amount_snapshot));
    expect(Number(doc.gross_amount)).toBe(Number(order.total_gross_snapshot));
    metrics.conversionsValidated += 1;
  });

  test("purchase -> inventory_movement crea referencia y actualiza stock cuando inventory esta activo", async () => {
    if (!hasModule("purchases") || !hasModule("inventory_movements") || !hasField("purchases", "product_id")) return;

    const product = await createFreshProduct();
    const beforeProduct = await getByIdThroughApi("products", product.id);
    const purchase = await createThroughApi("purchases", {
      supplier_id: (await ensureRecord("suppliers")).id,
      product_id: product.id,
      document_type: "compra_informal",
      folio_number: `COMP-${nextSeed("conv")}`,
      description: "Compra con ingreso a inventario",
      quantity: 4,
      amount: 2000,
      tax_amount: 380,
      total_gross: 2380,
      purchased_at: "2026-05-12",
      payment_method: "transferencia"
    }, { cache: false });

    const movementResult = await query(
      `SELECT *
       FROM inventory_movements
       WHERE reference_type = 'purchase' AND reference_id = $1
       ORDER BY id DESC
       LIMIT 1`,
      [String(purchase.id)]
    );

    expect(movementResult.rowCount).toBe(1);
    expect(String(movementResult.rows[0].product_id)).toBe(String(product.id));
    expect(Number(movementResult.rows[0].quantity)).toBe(4);
    expect(movementResult.rows[0].movement_type).toBe("entrada");

    const afterProduct = await getByIdThroughApi("products", product.id);
    expect(Number(afterProduct.stock)).toBe(Number(beforeProduct.stock) + 4);
    metrics.conversionsValidated += 1;
  });
});

describe("Vistas y resumenes", () => {
  test("order summary expone item_count, paid_total y balance_due", async () => {
    if (!hasModule("orders")) return;

    const order = await ensureRecord("orders");
    if (hasModule("payments")) {
      await ensureRecord("payments");
    }

    const result = await query("SELECT * FROM v_order_summary WHERE id = $1", [order.id]);
    expect(result.rowCount).toBe(1);
    expect(result.rows[0].item_count).toEqual(expect.any(Number));
    expect(result.rows[0].paid_total).toEqual(expect.any(Number));
    expect(result.rows[0].balance_due).toEqual(expect.any(Number));
    metrics.viewsValidated += 1;
  });

  test("cart summary expone item_count y total_net", async () => {
    if (!hasModule("carts")) return;

    const cart = await ensureRecord("carts");
    await ensureRecord("cart_items");

    const result = await query("SELECT * FROM v_cart_summary WHERE id = $1", [cart.id]);
    expect(result.rowCount).toBe(1);
    expect(result.rows[0].item_count).toEqual(expect.any(Number));
    expect(result.rows[0].total_net).toEqual(expect.any(Number));
    metrics.viewsValidated += 1;
  });

  test("quote summary expone item_count y total_net", async () => {
    if (!hasModule("quotes")) return;

    const quote = await ensureRecord("quotes");
    await ensureRecord("quote_items");

    const result = await query("SELECT * FROM v_quote_summary WHERE id = $1", [quote.id]);
    expect(result.rowCount).toBe(1);
    expect(result.rows[0].item_count).toEqual(expect.any(Number));
    expect(result.rows[0].total_net).toEqual(expect.any(Number));
    metrics.viewsValidated += 1;
  });

  test("inventory stock summary expone stock y movimientos acumulados", async () => {
    if (!hasModule("products")) return;

    const product = await ensureRecord("products");
    if (hasModule("inventory_movements")) {
      await ensureRecord("inventory_movements");
    }

    const result = await query("SELECT * FROM v_inventory_stock_summary WHERE id = $1", [product.id]);
    expect(result.rowCount).toBe(1);
    expect(result.rows[0].stock).toEqual(expect.any(Number));
    expect(result.rows[0].movement_count).toEqual(expect.any(Number));
    metrics.viewsValidated += 1;
  });
});

describe("Reglas comerciales y documentacion", () => {
  test("la documentacion de pagos no expone endpoint PUT", () => {
    if (!hasModule("payments")) return;

    const payments = getModule("payments");
    const putEndpoint = docs.endpoints.find((endpoint) => {
      return endpoint.method === "PUT" && endpoint.path.startsWith("/api/payments");
    });

    expect(payments.allowUpdate).toBe(false);
    expect(putEndpoint).toBeUndefined();
  });

  test("orders GET y PATCH nunca devuelven 500", async () => {
    if (!hasModule("orders")) return;

    const order = await ensureRecord("orders");

    const getResponse = await callApi("get", "/api/orders");
    expectStatus(getResponse, 200, "orders get list");

    const patchResponse = await callApi("put", `/api/orders/${order.id}`, { status: "confirmada" });
    expectStatusIn(patchResponse, [200, 400, 409], "orders patch");
  });

  test("clientes exigen email y telefono cuando el modulo esta exportado", async () => {
    if (!hasModule("customers")) return;

    const invalid = await callApi("post", "/api/customers", {
      name: `Cliente incompleto ${nextSeed("cliente")}`
    });
    expectStatus(invalid, 400, "customers incompleto");

    const valid = await callApi("post", "/api/customers", {
      name: `Cliente completo ${nextSeed("cliente")}`,
      email: uniqueEmail("cliente-completo"),
      phone: "123456789"
    });
    expectStatus(valid, 201, "customers completo");
  });
});

describe("Salud global", () => {
  test("ningun endpoint probado devuelve 500", () => {
    expect(metrics.endpointsWith500).toEqual([]);
  });
});
*/});
}

module.exports = {
  generatedAdminModulesTestJs
};
