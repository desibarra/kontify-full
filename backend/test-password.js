// test-password.js
const bcrypt = require("bcrypt");
const fs = require("fs");
const path = require("path");

// Ruta al archivo db.json
const DB_PATH = path.join(__dirname, "db.json");

// Leer la base de datos
const db = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));

// Contraseña que estás intentando validar
const passwordInput = "123456";

// Buscar al usuario
const user = db.users.find((u) => u.email === "usuario1@correo.com");

if (!user) {
  console.log("❌ Usuario no encontrado en db.json");
} else {
  // Comparar la contraseña
  bcrypt
    .compare(passwordInput, user.password)
    .then((match) => {
      if (match) {
        console.log(
          '✅ ¡ÉXITO! La contraseña "123456" SÍ coincide con el hash.',
        );
      } else {
        console.log(
          '❌ ERROR: La contraseña "123456" NO coincide con el hash.',
        );
      }
    })
    .catch((err) => {
      console.error("Error al comparar:", err);
    });
}
