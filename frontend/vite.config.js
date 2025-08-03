// frontend/vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import history from "connect-history-api-fallback";

export default defineConfig({
  plugins: [
    react(),
    // Plugin casero para inyectar el middleware de history-fallback
    {
      name: "html5-history-fallback",
      configureServer({ middlewares }) {
        // Antes que nada, todas las rutas que no existan
        // servirán tu index.html para que React Router
        // maneje el routing en el cliente.
        middlewares.use(
          history({
            verbose: true,
            disableDotRule: true,
            htmlAcceptHeaders: ["text/html", "application/xhtml+xml"],
          })
        );
      },
    },
  ],

  // Opciones del servidor de desarrollo
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: false,    // prueba 5173, luego 5174, 5175… si está ocupado
  },

  // Opciones de build (para que el dist quede junto al backend)
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});
