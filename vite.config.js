// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // carpeta donde vive tu frontend
  root: "frontend",

  // configuración del server de desarrollo
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: false, // si 5173 está en uso, probará 5174, 5175, …
    proxy: {
      // todo lo que vaya a /api/* lo redirige al backend
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },

  // dónde va a dejar el build final
  build: {
    outDir: "../dist",   // la carpeta dist a la altura de /backend y /frontend
    emptyOutDir: true,   // limpia la carpeta antes de generar
  },

  plugins: [react()],
});
