// Configuración i18n básica para Express
const i18next = require("i18next");
const Backend = require("i18next-fs-backend");
const middleware = require("i18next-http-middleware");
const path = require("path");

i18next
  .use(Backend)
  .use(middleware.LanguageDetector)
  .init({
    fallbackLng: "es",
    preload: ["es", "en"],
    backend: {
      loadPath: path.join(__dirname, "../../locales/{{lng}}/messages.json"),
    },
  });

module.exports = middleware.handle(i18next);
