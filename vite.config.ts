import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const outDir = (env.BUILD_DIR || process.env.BUILD_DIR || "dist").trim();

  return {
    plugins: [react()],
    build: {
      outDir,
      emptyOutDir: true,
    },
  };
});
