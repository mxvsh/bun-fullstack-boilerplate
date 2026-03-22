import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Button, Surface } from "@heroui/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { api, type Item } from "@/lib/api";
import { useAuthStore } from "@/stores/auth";
import Navbar from "@/components/layout/Navbar";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const { user, needsSetup, checked, check } = useAuthStore();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  async function load(showSpinner = false) {
    if (showSpinner) setLoading(true);
    try {
      const data = await api.getItems();
      setItems(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    (async () => {
      if (!checked) await check();
      const state = useAuthStore.getState();
      if (state.needsSetup) {
        navigate({ to: "/auth/register" });
      } else if (!state.user) {
        navigate({ to: "/auth/login" });
      } else {
        load(true);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 pt-10 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-end justify-between mb-10">
            <div>
              <h1 className="text-xl font-bold text-foreground mb-1">Items</h1>
              <p className="text-muted text-sm">
                Your sample items. Replace this with your own content.
              </p>
            </div>
            {items.length > 0 && (
              <Button onPress={() => alert("Add item modal goes here")}>
                <HugeiconsIcon icon={PlusSignIcon} size={16} />
                New Item
              </Button>
            )}
          </div>

          {items.length === 0 ? (
            <Surface className="text-center py-16 rounded-3xl">
              <p className="text-muted text-sm mb-4">
                No items yet. Create one to get started.
              </p>
              <Button onPress={() => alert("Add item modal goes here")}>
                <HugeiconsIcon icon={PlusSignIcon} size={16} />
                New Item
              </Button>
            </Surface>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <Surface key={item.id} className="rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    {item.description && (
                      <p className="text-xs text-muted mt-0.5">{item.description}</p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onPress={async () => {
                      await api.deleteItem(item.id);
                      load();
                    }}
                  >
                    Delete
                  </Button>
                </Surface>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pb-8 flex items-center justify-center">
        <span className="text-xs text-muted/50">
          loop{import.meta.env.VITE_VERSION ? ` (${import.meta.env.VITE_VERSION})` : ""}
        </span>
      </div>
    </div>
  );
}
