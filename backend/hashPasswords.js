const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const dbPath = path.join(__dirname, "db.json");
const saltRounds = 10;

// Leer archivo db.json
const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));

async function hashPasswords() {
  for (const user of db.users) {
    // Si la contraseña no está hasheada (ej: no empieza con $2a$)
    if (!user.password.startsWith("$2a$")) {
      const hash = await bcrypt.hash(user.password, saltRounds);
      user.password = hash;
      console.log(`Hasheada contraseña de ${user.email}`);
    } else {
      console.log(`Contraseña de ${user.email} ya está hasheada`);
    }
  }

  // Guardar cambios en db.json
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
  console.log("db.json actualizado con contraseñas hasheadas");
}

hashPasswords().catch(console.error);
