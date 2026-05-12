const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// i18n
const i18nMiddleware = require("./src/middlewares/i18n");
app.use(i18nMiddleware);

// Rutas
const apiRouter = require("./src/routes");
app.use("/api", apiRouter);

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  const t = req.t || ((k) => k);
  const code = err.code || err.error || "ERROR_INTERNO";
  res.status(500).json({ ok: false, error: t(`errors.${code}`) });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
