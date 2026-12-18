// Hierarquia de quais tipos cada perfil pode criar
// Chave: tipo do usuário logado | Valor: tipos que ele pode criar
export const HIERARQUIA_CRIACAO: Record<string, string[]> = {
  Admin: ['Admin', 'SCT circuito', 'SCT congregação', 'Capitão'],
  'SCT circuito': ['SCT circuito', 'SCT congregação', 'Capitão'],
  'SCT congregação': ['Capitão'],
  Capitão: [], // não pode criar nenhum
};
