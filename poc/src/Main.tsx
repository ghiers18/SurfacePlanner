import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.tsx";
import "./styles/fonts";

// The page ships prerendered static markup inside #root (see src/entry-server.tsx)
// so crawlers and link-unfurlers get real content. createRoot replaces that
// snapshot with the live SPA on load — a prerender + client-takeover model, not
// hydration (the snapshot renders <Landing> directly, the client renders via the
// router), so the two trees intentionally differ.
const container = document.getElementById("root")!;
container.replaceChildren();

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
