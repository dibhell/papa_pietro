import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // GitHub Pages deploy under repo path
  base: "/papa_pietro/",
  build: {
    rollupOptions: {
      input: ["index.html", "changelog/index.html", "changelog/en/index.html"],
    },
  },
});
