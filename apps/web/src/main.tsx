import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { api } from "./lib/api";

const router = createRouter({ routeTree });

// Inject optional analytics scripts at runtime based on server config.
// This keeps the frontend config-free — no VITE_ env vars required.
api.getMeta().then(({ analytics }) => {
  if (analytics.umami) {
    const s = document.createElement("script");
    s.defer = true;
    s.src = `${analytics.umami.url}/script.js`;
    s.dataset.websiteId = analytics.umami.websiteId;
    document.head.appendChild(s);
  }
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
