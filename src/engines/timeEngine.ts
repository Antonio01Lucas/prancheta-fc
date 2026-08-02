import { gameService } from "../services/gameService";

export const timeEngine = {
  /**
   * Avança o jogo em 1 dia.
   * Aqui ficará toda a orquestração (Matemática pura).
   */
  async advanceDay() {
    // 1. Pega o estado atual
    const currentState = await gameService.getGameState();
    
    // 2. Calcula a nova data
    const currentDate = new Date(currentState.data_atual);
    // Adiciona 1 dia
    currentDate.setDate(currentDate.getDate() + 1);
    
    const isoDate = currentDate.toISOString().split("T")[0]; // Mantém o formato YYYY-MM-DD

    // 3. TODO: (Futuro) Roda algoritmos biológicos (ex: curar jogadores lesados)
    // 4. TODO: (Futuro) Roda algoritmos financeiros (ex: pagar salários fim do mês)

    // 5. Salva no banco o novo estado
    return await gameService.updateGameState({
      data_atual: isoDate
    });
  }
};
