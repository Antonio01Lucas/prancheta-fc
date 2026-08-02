import { useQuery } from "@tanstack/react-query";
import { clubeService } from "../services/clubeService";

export function useClube() {
  return useQuery({
    queryKey: ["clube_principal"],
    queryFn: () => clubeService.getClube(),
    staleTime: 1000 * 60 * 15, // 15 minutos de cache, já que dados do clube mudam raramente numa mesma sessão
  });
}
