const { fileText } = require("../utils/project");

function generatedAdminModulesTestJs() {
  return fileText(function () {/*
require("dotenv").config();

const request = require("supertest");
const { app } = require("../src/app");
const { pool } = require("../src/config/db");
const { env } = require("../src/config/env");
const { crudModules } = require("../src/modules/crudModules");
const docs = require("../public/docs.json");

const enabledModules = crudModules.filter((mod) => !mod.special);
const enabledKeys = new Set(enabledModules.map((mod) => mod.key));
const moduleByKey = new Map(enabledModules.map((mod) => [mod.key, mod]));
const created = {};

let adminToken = "";
let adminId = "";

const suffix = Date.now().toString(36);

function hasModule(key) {
  return enabledKeys.has(key);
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

function uniqueEmail(prefix) {
  return `${prefix}.${suffix}@test.local`;
}

function expectStatusIn(response, statuses) {
  expect(statuses).toContain(response.statusCode);
}

async function createThroughApi(key, payload) {
  const mod = moduleByKey.get(key);
  const response = await api("post", "/api" + mod.routePath, payload);

  expect(response.statusCode).toBe(201);
  expect(response.body.data).toBeDefined();

  created[key] = response.body.data;
  return created[key];
}

async function ensureRecord(key) {
  if (created[key]) return created[key];
  if (!hasModule(key)) throw new Error(`Modulo no exportado: ${key}`);

  if (key === "customers") {
    return createThroughApi("customers", {
      name: `Cliente ${suffix}`,
      email: uniqueEmail("cliente"),
      phone: "123456789",
      status: "activo"
    });
  }

  if (key === "products") {
    return createThroughApi("products", {
      name: `Producto ${suffix}`,
      description: "Producto de prueba",
      price_net: 1500,
      stock: 10,
      status: "activo"
    });
  }

  if (key === "services") {
    return createThroughApi("services", {
      name: `Servicio ${suffix}`,
      description: "Servicio de prueba",
      base_price_net: 2000,
      status: "activo"
    });
  }

  if (key === "carts") {
    const customer = hasModule("customers") ? await ensureRecord("customers") : null;

    return createThroughApi("carts", {
      customer_id: customer ? customer.id : null,
      status: "abierto"
    });
  }

  if (key === "cart_items") {
    const cart = await ensureRecord("carts");
    const payload = {
      cart_id: cart.id,
      description: "Item de prueba",
      quantity: 1
    };

    if (hasModule("products")) {
      payload.product_id = (await ensureRecord("products")).id;
    } else if (hasModule("services")) {
      payload.service_id = (await ensureRecord("services")).id;
    }

    return createThroughApi("cart_items", payload);
  }

  if (key === "orders") {
    if (!hasModule("cart_items")) {
      throw new Error("No se puede crear una orden de prueba sin cart_items exportado.");
    }

    const cart = await ensureRecord("carts");
    await ensureRecord("cart_items");

    const response = await api("post", `/api/carts/${cart.id}/convert-to-order`, {});

    expect(response.statusCode).toBe(200);
    expect(response.body.data.order).toBeDefined();

    created.orders = response.body.data.order;
    return created.orders;
  }

  if (key === "order_items") {
    const order = await ensureRecord("orders");
    const response = await api("get", "/api/order-items");

    expect(response.statusCode).toBe(200);

    const item = (response.body.data || []).find((row) => String(row.order_id) === String(order.id));
    expect(item).toBeDefined();

    created.order_items = item;
    return created.order_items;
  }

  if (key === "payments") {
    const order = await ensureRecord("orders");

    return createThroughApi("payments", {
      order_id: order.id,
      reference: "",
      amount: 1000,
      method: "transferencia",
      status: "pagado",
      paid_at: "2026-05-12"
    });
  }

  if (key === "sales") {
    const payment = await ensureRecord("payments");

    return createThroughApi("sales", {
      payment_id: payment.id,
      document_type: "boleta",
      folio_number: `VENTA-${suffix}`,
      status: "emitida",
      issued_at: "2026-05-12",
      notes: "Venta de prueba"
    });
  }

  if (key === "purchases") {
    return createThroughApi("purchases", {
      document_type: "compra_informal",
      supplier_name: "Proveedor test",
      folio_number: `COMPRA-${suffix}`,
      description: "Compra de prueba",
      amount: 1200,
      purchased_at: "2026-05-12",
      payment_method: "transferencia",
      notes: "Compra generada por test"
    });
  }

  if (key === "expenses") {
    return createThroughApi("expenses", {
      expense_type: "gasto_informal",
      description: "Gasto de prueba",
      recipient_name: "Receptor test",
      amount: 900,
      spent_at: "2026-05-12",
      payment_method: "efectivo",
      notes: "Gasto generado por test"
    });
  }

  if (key === "images") {
    const payload = {
      title: `Imagen ${suffix}`,
      url: "https://example.com/image.png",
      alt_text: "Imagen de prueba",
      sort_order: 0,
      status: "activo"
    };

    if (hasModule("products")) {
      payload.product_id = (await ensureRecord("products")).id;
    } else if (hasModule("services")) {
      payload.service_id = (await ensureRecord("services")).id;
    }

    return createThroughApi("images", payload);
  }

  if (key === "documents") {
    return createThroughApi("documents", {
      customer_id: (await ensureRecord("customers")).id,
      title: `Documento ${suffix}`,
      document_type: "archivo",
      url: "https://example.com/document.pdf",
      status: "activo"
    });
  }

  if (key === "tasks") {
    return createThroughApi("tasks", {
      title: `Tarea ${suffix}`,
      description: "Tarea generada por test",
      customer_id: (await ensureRecord("customers")).id,
      priority: "normal",
      status: "pendiente"
    });
  }

  throw new Error(`Falta factory de test para modulo: ${key}`);
}

function moduleHasCreateValidation(mod) {
  const hasRequiredFields = (mod.fields || []).some((field) => {
    return field.required && !field.readonly && field.createable !== false && !field.virtual;
  });

  return hasRequiredFields || Array.isArray(mod.constraints) && mod.constraints.length > 0;
}

function patchPayloadFor(key) {
  if (key === "customers") return { name: `Cliente editado ${suffix}` };
  if (key === "products") return { stock: 11 };
  if (key === "services") return { base_price_net: 2100 };
  if (key === "carts") return { status: "abandonado" };
  if (key === "sales") return { status: "pagada" };
  if (key === "purchases") return { notes: "Compra editada por test" };
  if (key === "expenses") return { notes: "Gasto editado por test" };
  if (key === "images") return { title: `Imagen editada ${suffix}` };
  if (key === "documents") return { title: `Documento editado ${suffix}` };
  if (key === "tasks") return { status: "realizada" };

  return { status: "activo" };
}

beforeAll(async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD
    });

  expect(response.statusCode).toBe(200);
  expect(response.body.token).toBeDefined();
  expect(response.body.user.id).toBeDefined();

  adminToken = response.body.token;
  adminId = response.body.user.id;
});

afterAll(async () => {
  await pool.end();
});

describe("Autenticacion y administracion", () => {
  test("rechaza login sin credenciales", async () => {
    const response = await request(app).post("/api/auth/login").send({});
    expect(response.statusCode).toBe(400);
  });

  test("permite consultar sesion con Bearer token", async () => {
    const response = await api("get", "/api/auth/me");
    expect(response.statusCode).toBe(200);
    expect(response.body.user.id).toBe(adminId);
  });

  test("no permite crear usuario en blanco", async () => {
    const response = await api("post", "/api/users", {});
    expect(response.statusCode).toBe(400);
  });

  test("no permite crear usuario sin nombre", async () => {
    const response = await api("post", "/api/users", {
      email: uniqueEmail("sin-nombre"),
      password: "admin1234"
    });
    expect(response.statusCode).toBe(400);
  });

  test("no permite crear usuario sin correo", async () => {
    const response = await api("post", "/api/users", {
      name: "Usuario sin correo",
      password: "admin1234"
    });
    expect(response.statusCode).toBe(400);
  });

  test("no permite crear usuario sin password", async () => {
    const response = await api("post", "/api/users", {
      name: "Usuario sin password",
      email: uniqueEmail("sin-password")
    });
    expect(response.statusCode).toBe(400);
  });

  test("no permite doble password inconsistente al crear usuario", async () => {
    const response = await api("post", "/api/users", {
      name: "Usuario password doble",
      email: uniqueEmail("password-doble"),
      password: "admin1234",
      password2: "otra1234"
    });
    expect(response.statusCode).toBe(400);
  });

  test("permite editar el usuario admin", async () => {
    const response = await api("put", `/api/users/${adminId}`, {
      name: "Admin Editado"
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.name).toBe("Admin Editado");
  });

  test("no permite guardar password vacia al editar", async () => {
    const response = await api("put", `/api/users/${adminId}`, {
      password: ""
    });

    expect(response.statusCode).toBe(400);
  });

  test("no permite borrar el usuario autenticado", async () => {
    const response = await api("delete", `/api/users/${adminId}`);
    expect(response.statusCode).toBe(409);
  });
});

describe("Modulos exportados", () => {
  test("health responde correctamente", async () => {
    const response = await request(app).get("/api/health");
    expect(response.statusCode).toBe(200);
    expect(response.body.ok).toBe(true);
  });

  for (const mod of enabledModules) {
    describe(`${mod.label} (${mod.key})`, () => {
      test("rechaza listado sin autenticacion", async () => {
        const response = await request(app).get("/api" + mod.routePath);
        expect(response.statusCode).toBe(401);
      });

      test("permite listado autenticado", async () => {
        const response = await api("get", "/api" + mod.routePath);
        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body.data)).toBe(true);
      });

      if (mod.allowCreate === false) {
        test("no permite creacion manual", async () => {
          const response = await api("post", "/api" + mod.routePath, {});
          expect(response.statusCode).toBe(405);
        });
      } else {
        if (moduleHasCreateValidation(mod)) {
          test("rechaza creacion vacia cuando hay campos requeridos", async () => {
            const response = await api("post", "/api" + mod.routePath, {});
            expect(response.statusCode).toBe(400);
          });
        }

        test("permite crear con payload minimo valido", async () => {
          const item = await ensureRecord(mod.key);
          expect(item.id).toBeDefined();
        });
      }

      if (mod.allowUpdate === false) {
        test("no permite edicion", async () => {
          let item = null;

          if (mod.allowCreate !== false) {
            item = await ensureRecord(mod.key);
          } else if (mod.key === "order_items") {
            item = await ensureRecord("order_items");
          }

          if (!item) return;

          const response = await api("put", "/api" + mod.routePath + "/" + item.id, patchPayloadFor(mod.key));
          expect(response.statusCode).toBe(405);
        });
      } else if (mod.allowCreate !== false) {
        test("permite edicion minima", async () => {
          const item = await ensureRecord(mod.key);
          const response = await api("put", "/api" + mod.routePath + "/" + item.id, patchPayloadFor(mod.key));

          expectStatusIn(response, [200, 400, 409]);
        });
      }
    });
  }
});

describe("Reglas financieras", () => {
  test("la documentacion de pagos no expone endpoint PUT", () => {
    if (!hasModule("payments")) return;

    const payments = moduleByKey.get("payments");
    const putEndpoint = docs.endpoints.find((endpoint) => {
      return endpoint.method === "PUT" && endpoint.path.startsWith("/api/payments");
    });

    expect(payments.allowUpdate).toBe(false);
    expect(putEndpoint).toBeUndefined();
  });

  test("pagos exigen monto mayor a cero y fecha de pago", async () => {
    if (!hasModule("payments")) return;

    const order = await ensureRecord("orders");
    const response = await api("post", "/api/payments", {
      order_id: order.id,
      amount: 0,
      paid_at: ""
    });

    expect(response.statusCode).toBe(400);
  });

  test("no permite eliminar pago asociado a venta", async () => {
    if (!hasModule("payments") || !hasModule("sales")) return;

    const payment = await ensureRecord("payments");
    await ensureRecord("sales");

    const response = await api("delete", `/api/payments/${payment.id}`);
    expect(response.statusCode).toBe(409);
  });

  test("clientes exigen email y telefono cuando el modulo esta exportado", async () => {
    if (!hasModule("customers")) return;

    const invalid = await api("post", "/api/customers", {
      name: `Cliente incompleto ${suffix}`
    });
    expect(invalid.statusCode).toBe(400);

    const valid = await api("post", "/api/customers", {
      name: `Cliente completo ${suffix}`,
      email: uniqueEmail("cliente-completo"),
      phone: "123456789"
    });
    expect(valid.statusCode).toBe(201);
  });
});
*/});
}


module.exports = {
  generatedAdminModulesTestJs
};
