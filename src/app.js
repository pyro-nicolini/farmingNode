const express = require("express");
const path = require("path");
const { createGeneratorRouter } = require("./generator/http/router");

function createApp() {
  const app = express();

  app.use(express.json({ limit: "1mb" }));
  app.use(express.static(path.join(__dirname, "..", "public")));
  app.use("/api", createGeneratorRouter());

  app.use((error, req, res, next) => {
    void req;
    void next;

    res.status(error.status || 500).json({
      ok: false,
      error: error.message || "GENERATOR_ERROR"
    });
  });

  return app;
}

module.exports = {
  createApp
};
