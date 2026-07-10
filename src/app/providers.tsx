"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function Providers({ children }: { children: React.ReactNode }) {
  // Instanciamos o QueryClient dentro de um estado para garantir que cada usuário
  // tenha sua própria instância de cache isolada e que ela não se perca nos re-renders.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Configuração tática para o Prancheta F.C.:
            staleTime: 1000 * 5, // Os dados das planilhas são considerados "frescos" por 5 segundos
            refetchOnWindowFocus: false, // Evita recarregar a tática só porque o cara mudou de aba no PC
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
