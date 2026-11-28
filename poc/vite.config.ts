import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ command, mode, isSsrBuild }) => {
  const env = loadEnv(mode, ".", "");
  const base = env.PROD && command === "build" ? "https://surfaceplanner.app/" : "/";

  return {
    plugins: [react()],
    server: {
      host: true,
      port: 3007,
      open: true,
    },
    base,
    define: {
      "import.meta.env.VITE_PUBLIC_URL": JSON.stringify(env.VITE_PUBLIC_URL),
      "import.meta.env.VITE_APP_BASE": JSON.stringify(base),
    },
    // Prerender bundle (src/entry-server.tsx): inline all deps so the output runs
    // under Node's native ESM loader. MUI/react-transition-group use directory
    // imports that Node's strict resolver rejects when left external.
    ssr: {
      noExternal: isSsrBuild ? true : undefined,
    },
  };
});
