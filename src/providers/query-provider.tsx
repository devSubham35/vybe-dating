"use client";
import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  MutationCache,
} from "@tanstack/react-query";
import { Toaster, toast } from "sonner";
import { Check, AlertTriangle, CircleAlert, Info, X } from "lucide-react";
import styles from "./toast.module.css";
export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        mutationCache: new MutationCache({
          onError: (e) => {
            toast.error(e.message);
          },
        }),
        defaultOptions: {
          queries: { staleTime: 20000, retry: 1 },
          mutations: { retry: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster
        position="bottom-right"
        closeButton
        icons={{
          success: <Check size={18} strokeWidth={3} />,
          error: <CircleAlert size={19} strokeWidth={2.4} />,
          warning: <AlertTriangle size={18} />,
          info: <Info size={18} />,
          close: <X size={16} />,
        }}
        toastOptions={{
          unstyled: true,
          classNames: styles,
          closeButtonAriaLabel: "Dismiss notification",
        }}
      />
    </QueryClientProvider>
  );
}
