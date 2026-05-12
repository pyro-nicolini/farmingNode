// Modelo de Customers exportado desde la definición original
module.exports = {
  key: "customers",
  label: "Clientes",
  tableName: "customers",
  routePath: "/customers",
  dependsOn: [],
  labelField: "name",
  idSql: "id BIGSERIAL PRIMARY KEY",
  allowCreate: true,
  allowUpdate: true,
  allowDelete: true,
  fields: [
    {
      name: "name",
      label: "Nombre",
      type: "text",
      sql: "VARCHAR(160) NOT NULL",
      required: true,
    },
    { name: "email", label: "Email", type: "email", sql: "VARCHAR(180)" },
    { name: "phone", label: "Telefono", type: "text", sql: "VARCHAR(60)" },
    {
      name: "status",
      label: "Estado",
      type: "select",
      sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'",
      options: ["activo", "inactivo"],
      defaultValue: "activo",
    },
  ],
};
