import { useEffect, useRef, useState } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { appPath } from "@/lib/base-path";

export function PwaStatus() {
  const [online, setOnline] = useState(true);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const refreshing = useRef(false);

  useEffect(() => {
    setOnline(navigator.onLine);
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    if (!("serviceWorker" in navigator) || import.meta.env.DEV) {
      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      };
    }

    const handleControllerChange = () => {
      if (refreshing.current) return;
      refreshing.current = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
    navigator.serviceWorker
      .register(appPath("/sw.js"), { scope: appPath("/") })
      .then((registration) => {
        if (registration.waiting) setWaitingWorker(registration.waiting);
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          worker?.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller)
              setWaitingWorker(worker);
          });
        });
      })
      .catch(() => undefined);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
    };
  }, []);

  if (!online) {
    return (
      <div
        className="fixed inset-x-3 top-3 z-[100] mx-auto flex min-h-11 max-w-md items-center justify-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background shadow-float"
        role="status"
      >
        <WifiOff className="h-4 w-4" aria-hidden="true" />
        Sem conexão · alterações podem demorar a sincronizar
      </div>
    );
  }

  if (waitingWorker) {
    return (
      <div
        className="fixed inset-x-3 top-3 z-[100] mx-auto flex min-h-12 max-w-md items-center justify-between gap-3 rounded-2xl bg-foreground px-4 text-sm text-background shadow-float"
        role="status"
      >
        <span className="font-semibold">Nova versão disponível</span>
        <button
          type="button"
          className="flex min-h-11 items-center gap-2 rounded-full bg-background px-4 font-bold text-foreground"
          onClick={() => waitingWorker.postMessage({ type: "SKIP_WAITING" })}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Atualizar
        </button>
      </div>
    );
  }

  return null;
}
