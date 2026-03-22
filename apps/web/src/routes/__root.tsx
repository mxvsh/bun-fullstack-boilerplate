import { createRootRoute, Outlet } from "@tanstack/react-router";

/**
 * Root layout — wraps every route.
 * Add global providers (QueryClientProvider, HeroUIProvider, etc.) here.
 */
export const Route = createRootRoute({
  component: () => <Outlet />,
});
