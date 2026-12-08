"use client";

import React, { useState, useSyncExternalStore } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { AppMotionConfig } from "@/components/motion/MotionPrimitives";
import { ApiError } from "@/lib/api/client";
import { getServerThemePreference, getThemePreference, subscribeToTheme } from "@/lib/theme-preference";

export default function QueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const theme = useSyncExternalStore(subscribeToTheme, getThemePreference, getServerThemePreference);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 30, // 30 seconds
            refetchOnWindowFocus: false,
            retry: (failures, error) => failures < 1 && !(error instanceof ApiError && error.status < 500),
          },
        },
      })
  );

  return (
    <AppMotionConfig>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster theme={theme} position="top-right" richColors closeButton />
      </QueryClientProvider>
    </AppMotionConfig>
  );
}
