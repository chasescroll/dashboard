"use client";

import React,{ useState } from "react";
import { QueryClient,QueryClientProvider } from "@tanstack/react-query";
import { Provider as ChakraUIProvider } from "@/components/ui/provider";
import { Toaster } from "@/components/ui/toaster";
import ModalLayout from "@/components/shared/modalLayout";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ChakraUIProvider>
        {children}
        <Toaster />
        <ModalLayout />
      </ChakraUIProvider>
    </QueryClientProvider>
  );
}

export default Providers;
