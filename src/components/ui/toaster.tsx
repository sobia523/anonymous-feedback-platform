'use client'

import React, { useEffect, useState } from "react";

export type ToastType = "success" | "error" | "info";

type Toast = {
  id: string;
  message: string;
  type?: ToastType;
};

export function toast(message: string, type: ToastType = "info") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("app-toast", { detail: { message, type } })
  );
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    function onToast(event: Event) {
      const detail = (event as CustomEvent).detail as {
        message: string;
        type?: ToastType;
      };

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const newToast: Toast = { id, message: detail.message, type: detail.type };

      setToasts((t) => [newToast, ...t]);

      // auto remove after 4s
      setTimeout(() => {
        setToasts((t) => t.filter((x) => x.id !== id));
      }, 4000);
    }

    window.addEventListener("app-toast", onToast as EventListener);
    return () => window.removeEventListener("app-toast", onToast as EventListener);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div style={{ position: "fixed", right: 16, bottom: 16, zIndex: 9999 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              minWidth: 200,
              padding: "8px 12px",
              borderRadius: 8,
              color: "white",
              background: t.type === "error" ? "#dc2626" : t.type === "success" ? "#16a34a" : "#374151",
              boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
            }}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
