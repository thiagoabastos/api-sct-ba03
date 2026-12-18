import { AjusteCarro } from '@prisma/client';

export interface OrganizarCarroFiltros {
  eventoId?: number;
  congregacaoId?: number;
  capitaoId?: number;
  empresaId?: number;
  dia?: string;
  ajuste?: AjusteCarro;
  page?: number;
  limit?: number;
}

export interface ApanhaFiltros {
  congregacaoId?: number;
  local?: string;
  page?: number;
  limit?: number;
}
