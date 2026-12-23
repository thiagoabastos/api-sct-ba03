/**
 * ============================================================================
 * SCT-BA03 — CONTRATOS E DEFINIÇÕES DE TIPOS TYPESCRIPT DA API REST
 * ============================================================================
 * Este arquivo contém todas as interfaces, tipos, enums e DTOs necessários para
 * integrar qualquer aplicação cliente (React, Vite, Next.js, Mobile) com a API
 * Backend SCT-BA03.
 *
 * Não depende de nenhum pacote externo do NestJS ou Prisma. Pode ser copiado
 * diretamente para o projeto frontend (ex: em `src/types/api.ts`).
 * ============================================================================
 */

// ============================================================================
// 1. ENUMS E CONSTANTES DE DOMÍNIO
// ============================================================================

export type TipoEvento = 'assembleia' | 'congresso';

export type StatusPagamento = 'pendente' | 'pago';

export type AvaliacaoMotorista = 'EXCELENTE' | 'BOA' | 'REGULAR' | 'MA';

export type AvaliacaoVeiculo = 'EXCELENTE' | 'BOA' | 'REGULAR' | 'PESSIMA';

export type SimNao = 'SIM' | 'NAO';

export type DiaSemanaCongresso = 'sexta' | 'sabado' | 'domingo';

export type PerfilUsuario =
    | 'Admin'
    | 'SCT circuito'
    | 'SCT congregação'
    | 'Capitão';

/**
 * Catálogo completo de permissões RBAC da API SCT-BA03
 */
export type PermissaoNome =
    // Configurações
    | 'config_geral_ver'
    | 'config_geral_editar'
    // Auditórios
    | 'auditorio_ver'
    | 'auditorio_criar'
    | 'auditorio_editar'
    | 'auditorio_excluir'
    // Complexos
    | 'complexo_ver'
    | 'complexo_criar'
    | 'complexo_editar'
    | 'complexo_excluir'
    // Tipos de Eventos Mestres
    | 'evento_tipo_ver'
    | 'evento_tipo_criar'
    | 'evento_tipo_editar'
    | 'evento_tipo_excluir'
    // Eventos Anuais
    | 'evento_ver'
    | 'evento_criar'
    | 'evento_editar'
    | 'evento_excluir'
    // Congregações e Pontos de Apanha
    | 'congregacao_ver'
    | 'congregacao_criar'
    | 'congregacao_editar'
    | 'congregacao_excluir'
    | 'apanha_ver'
    | 'apanha_criar'
    | 'apanha_editar'
    | 'apanha_excluir'
    // Empresas de Ônibus
    | 'empresa_ver'
    | 'empresa_criar'
    | 'empresa_editar'
    | 'empresa_excluir'
    // Usuários e RBAC
    | 'usuario_ver'
    | 'usuario_criar'
    | 'usuario_editar'
    | 'usuario_excluir'
    | 'tipo_usuario_ver'
    | 'tipo_usuario_criar'
    | 'tipo_usuario_editar'
    | 'tipo_usuario_excluir'
    | 'permissao_ver'
    | 'permissao_criar'
    | 'permissao_editar'
    | 'permissao_excluir'
    // Pessoas e Passageiros
    | 'pessoa_ver'
    | 'pessoa_criar'
    | 'pessoa_editar'
    | 'pessoa_excluir'
    // Arranjos e Pagamentos
    | 'arranjo_ver'
    | 'arranjo_criar'
    | 'arranjo_editar'
    | 'arranjo_excluir'
    // Organização de Carros
    | 'organizar_carro_ver'
    | 'organizar_carro_criar'
    | 'organizar_carro_editar'
    | 'organizar_carro_excluir'
    // Checklist Operacional
    | 'checklist_ver'
    | 'checklist_marcar'
    // Controle de Qualidade
    | 'controle_qualidade_ver'
    | 'controle_qualidade_criar'
    | 'controle_qualidade_editar'
    | 'controle_qualidade_excluir'
    // Documentos e Tutoriais
    | 'documento_ver'
    | 'documento_criar'
    | 'documento_excluir'
    | 'tutorial_ver'
    | 'tutorial_criar'
    | 'tutorial_editar'
    | 'tutorial_excluir'
    // Relatórios e Estatísticas
    | 'estatisticas_circuito_ver'
    | 'estatisticas_congregacao_ver'
    // Suporte
    | 'suporte_enviar';

// ============================================================================
// 2. MODELOS DE ENTIDADES DO BANCO DE DADOS
// ============================================================================

export interface Complexo {
    id: number;
    nome: string;
    createdAt?: string;
    updatedAt?: string;
    congregacoes?: Congregacao[];
    _count?: {
        congregacoes?: number;
    };
}

export interface Congregacao {
    id: number;
    nome: string;
    complexoId?: number | null;
    complexo?: { id: number; nome: string } | null;
    createdAt?: string;
    updatedAt?: string;
    apanhas?: Apanha[];
}

export interface Apanha {
    id: number;
    local: string;
    congregacaoId: number;
    createdAt?: string;
    updatedAt?: string;
    congregacao?: Congregacao;
}

export interface Pessoa {
    id: number;
    nome: string;
    congregacaoId: number;
    createdAt?: string;
    updatedAt?: string;
    congregacao?: Congregacao;
}

export interface TipoUsuario {
    id: number;
    nome: PerfilUsuario | string;
    descricao?: string | null;
    createdAt?: string;
    updatedAt?: string;
    permissoes?: Array<{ permissao: Permissao }>;
}

export interface Permissao {
    id: number;
    nome: PermissaoNome | string;
    descricao?: string | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface Usuario {
    id: number;
    nome: string;
    email: string;
    celular?: string | null;
    congregacaoId: number;
    tipoUsuarioId: number;
    createdAt?: string;
    updatedAt?: string;
    congregacao?: Congregacao;
    tipoUsuario?: TipoUsuario;
}

export interface Auditorio {
    id: number;
    nome: string;
    fusoHorario: string; // Ex: "+00:00" ou "-01:00"
    createdAt?: string;
    updatedAt?: string;
}

export interface EventoTipo {
    id: number;
    nome: string;
    tipo: TipoEvento;
    horario: string; // Ex: "09:30"
    createdAt?: string;
    updatedAt?: string;
}

export interface Evento {
    id: number;
    eventoTipoId: number;
    auditorioId?: number | null;
    ano: string; // Ex: "2026"
    valor?: number | string | null;
    dataEvento?: string | null;
    dataLimiteNome?: string | null;
    dataLimitePagamento?: string | null;
    dataLimiteDeposito?: string | null;
    horarioSaidaOnibus?: string | null;
    createdAt?: string;
    updatedAt?: string;
    eventoTipo?: EventoTipo;
    auditorio?: Auditorio | null;
    congregacoes?: Array<{ congregacaoId: number; congregacao?: Congregacao }>;
}

export interface Empresa {
    id: number;
    nome: string;
    telefone: string;
    email?: string | null;
    valorOnibus?: number | string | null;
    valorPassagem?: number | string | null;
    transferenciaBancaria?: string | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface FormaPagamento {
    id: number;
    nome: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface ArranjoCongregacao {
    id: number;
    congregacaoId: number;
    eventoId: number;
    status: StatusPagamento;
    dataPago?: string | null;
    observacoes?: string | null;
    criadoPor?: number | null;
    atualizadoPor?: number | null;
    createdAt?: string;
    updatedAt?: string;
    congregacao?: Congregacao;
    evento?: Evento;
    nomes?: NomeArranjoCongregacao[];
    pagamentos?: PagamentoArranjoCongregacao[];
}

export interface NomeArranjoCongregacao {
    id: number;
    pessoaId: number;
    arranjoCongregacaoId: number;
    menorIdade: boolean;
    sexta: boolean;
    sabado: boolean;
    domingo: boolean;
    carro?: string | null;
    carroSexta?: string | null;
    carroSabado?: string | null;
    carroDomingo?: string | null;
    ida: boolean;
    idaSexta?: boolean;
    idaSabado?: boolean;
    idaDomingo?: boolean;
    volta: boolean;
    voltaSexta?: boolean;
    voltaSabado?: boolean;
    voltaDomingo?: boolean;
    observacao?: string | null;
    observacaoSexta?: string | null;
    observacaoSabado?: string | null;
    observacaoDomingo?: string | null;
    createdAt?: string;
    updatedAt?: string;
    pessoa?: Pessoa;
}

export interface PagamentoArranjoCongregacao {
    id: number;
    arranjoCongregacaoId: number;
    formaPagamentoId: number;
    valor: number | string;
    createdAt?: string;
    updatedAt?: string;
    formaPagamento?: FormaPagamento;
}

export interface OrganizarCarro {
    id: number;
    capitaoId?: number | null;
    eventoId: number;
    congregacaoId: number;
    carro?: string | null;
    dia?: string | null;
    createdAt?: string;
    updatedAt?: string;
    capitao?: Usuario | null;
    evento?: Evento;
    congregacao?: Congregacao;
    apanhas?: Array<{ apanhaId: number; apanha?: Apanha }>;
}

export interface ControleQualidade {
    id: number;
    organizarCarroId: number;
    empresa?: string | null;
    placa?: string | null;
    numeroOnibus?: string | null;
    motorista?: string | null;
    telefoneMotorista?: string | null;
    aparenciaMotorista?: AvaliacaoMotorista | null;
    educacao: AvaliacaoMotorista;
    condicaoPneus?: AvaliacaoVeiculo | null;
    limpezaCarro?: AvaliacaoVeiculo | null;
    extintorIncendioDisponivel?: SimNao | null;
    problemasQuantoHorario?: SimNao | null;
    pontosEmbarqueProblemas?: SimNao | null;
    trafegouAcostamento?: SimNao | null;
    velocidadeTrafegou?: SimNao | null;
    informacoesAdicionaisSugestoes?: string | null;
    createdAt?: string;
    updatedAt?: string;
    organizarCarro?: OrganizarCarro;
}

export interface Tutorial {
    id: number;
    titulo: string;
    tipoUsuarioId?: number | null;
    texto?: string | null;
    video?: string | null;
    createdAt?: string;
    updatedAt?: string;
    tipoUsuario?: TipoUsuario | null;
}

export interface Documento {
    id: number;
    nome: string;
    url: string;
    googleDriveFileId?: string | null;
    googleDriveFile?: GoogleDriveFile | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface GoogleDriveFile {
    id: string; // UUID
    originalName: string;
    mimeType: string;
    size: number;
    googleDriveFileId: string;
    webViewLink?: string | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface InformacaoGeral {
    id: number;
    emailAdmin: string;
    idadeMinimaCobranca: number;
}

// ============================================================================
// 3. DTOs DE REQUISIÇÃO (REQUESTS)
// ============================================================================

// --- Autenticação ---
export interface EnviarSenhaEmailDto {
    email: string;
}

export interface LoginDto {
    email: string;
    senha: string; // Código numérico de 6 dígitos
}

// --- Configurações Gerais ---
export interface UpdateConfiguracaoGeralDto {
    emailAdmin?: string;
    idadeMinimaCobranca?: number;
}

// --- Auditórios ---
export interface CreateAuditorioDto {
    nome: string;
    fusoHorario?: string; // Padrão "+00:00"
}

export interface UpdateAuditorioDto {
    nome?: string;
    fusoHorario?: string;
}

// --- Tipos de Eventos ---
export interface CreateEventoTipoDto {
    nome: string;
    tipo: TipoEvento;
    horario: string; // Ex: "09:30"
}

export interface UpdateEventoTipoDto {
    nome?: string;
    tipo?: TipoEvento;
    horario?: string;
}

// --- Eventos Anuais ---
export interface CreateEventoDto {
    eventoTipoId: number;
    auditorioId?: number;
    ano: string; // Ex: "2026"
    valor?: number;
    dataEvento?: string; // ISO Date YYYY-MM-DD
    dataLimiteNome?: string;
    dataLimitePagamento?: string;
    dataLimiteDeposito?: string;
    horarioSaidaOnibus?: string;
    congregaçõesIds?: number[];
}

export interface UpdateEventoDto {
    eventoTipoId?: number;
    auditorioId?: number;
    ano?: string;
    valor?: number;
    dataEvento?: string;
    dataLimiteNome?: string;
    dataLimitePagamento?: string;
    dataLimiteDeposito?: string;
    horarioSaidaOnibus?: string;
    congregaçõesIds?: number[];
}

// --- Congregações e Apanhas ---
export interface CreateCongregacaoDto {
    nome: string;
}

export interface UpdateCongregacaoDto {
    nome?: string;
}

export interface CreateApanhaDto {
    local: string;
    congregacaoId: number;
}

export interface UpdateApanhaDto {
    local?: string;
}

// --- Empresas ---
export interface CreateEmpresaDto {
    nome: string;
    telefone: string;
    email?: string;
    valorOnibus?: number;
    valorPassagem?: number; // Se omitido, backend calcula valorOnibus / 46
    transferenciaBancaria?: string;
}

export interface UpdateEmpresaDto {
    nome?: string;
    telefone?: string;
    email?: string;
    valorOnibus?: number;
    valorPassagem?: number;
    transferenciaBancaria?: string;
}

// --- Usuários e RBAC ---
export interface CreateUsuarioDto {
    nome: string;
    email: string;
    celular?: string;
    congregacaoId: number;
    tipoUsuarioId: number;
}

export interface UpdateUsuarioDto {
    nome?: string;
    email?: string;
    celular?: string;
    congregacaoId?: number;
    tipoUsuarioId?: number;
}

export interface CreateTipoUsuarioDto {
    nome: string;
    descricao?: string;
    permissoesIds?: number[];
}

export interface UpdateTipoUsuarioDto {
    nome?: string;
    descricao?: string;
    permissoesIds?: number[];
}

// --- Pessoas ---
export interface CreatePessoaDto {
    nome: string;
    congregacaoId: number;
}

export interface UpdatePessoaDto {
    nome?: string;
}

// --- Arranjos e Passageiros ---
export interface NomeArranjoItemDto {
    pessoaId: number;
    menorIdade?: boolean;
    sexta?: boolean;
    sabado?: boolean;
    domingo?: boolean;
    carro?: string;
    observacao?: string;
}

export interface PagamentoArranjoItemDto {
    formaPagamentoId: number;
    valor: number;
}

export interface CreateArranjoDto {
    eventoId: number;
    congregacaoId: number;
    status?: StatusPagamento;
    observacoes?: string;
    nomes?: NomeArranjoItemDto[];
    pagamentos?: PagamentoArranjoItemDto[];
}

export interface UpdateArranjoDto {
    status?: StatusPagamento;
    dataPago?: string;
    observacoes?: string;
}

export interface CreateNomeArranjoDto {
    pessoaId: number;
    arranjoCongregacaoId: number;
    menorIdade?: boolean;
    sexta?: boolean;
    sabado?: boolean;
    domingo?: boolean;
    carro?: string;
    observacao?: string;
}

export interface UpdateNomeArranjoDto {
    carro?: string;
    carroSexta?: string;
    carroSabado?: string;
    carroDomingo?: string;
    menorIdade?: boolean;
    sexta?: boolean;
    sabado?: boolean;
    domingo?: boolean;
    observacao?: string;
}

export interface CreatePagamentoArranjoDto {
    arranjoCongregacaoId: number;
    formaPagamentoId: number;
    valor: number;
}

// --- Organização de Carros ---
export interface CreateOrganizarCarroDto {
    eventoId: number;
    congregacaoId: number;
    carro: string; // Ex: "01"
    capitaoId?: number;
    dia?: string;
    apanhasIds?: number[];
}

export interface UpdateOrganizarCarroDto {
    carro?: string;
    capitaoId?: number;
    dia?: string;
    apanhasIds?: number[];
}

// --- Checklist Operacional ---
export interface MarcarChecklistDto {
    nomeArranjoId: number;
    ida?: boolean;
    volta?: boolean;
    dia?: DiaSemanaCongresso;
    observacao?: string;
}

// --- Controle de Qualidade ---
export interface CreateControleQualidadeDto {
    organizarCarroId: number;
    empresa?: string;
    placa?: string;
    numeroOnibus?: string;
    motorista?: string;
    telefoneMotorista?: string;
    aparenciaMotorista?: AvaliacaoMotorista;
    educacao: AvaliacaoMotorista;
    condicaoPneus?: AvaliacaoVeiculo;
    limpezaCarro?: AvaliacaoVeiculo;
    extintorIncendioDisponivel?: SimNao;
    problemasQuantoHorario?: SimNao;
    pontosEmbarqueProblemas?: SimNao;
    trafegouAcostamento?: SimNao;
    velocidadeTrafegou?: SimNao;
    informacoesAdicionaisSugestoes?: string;
}

export interface UpdateControleQualidadeDto {
    empresa?: string;
    placa?: string;
    numeroOnibus?: string;
    motorista?: string;
    telefoneMotorista?: string;
    aparenciaMotorista?: AvaliacaoMotorista;
    educacao?: AvaliacaoMotorista;
    condicaoPneus?: AvaliacaoVeiculo;
    limpezaCarro?: AvaliacaoVeiculo;
    extintorIncendioDisponivel?: SimNao;
    problemasQuantoHorario?: SimNao;
    pontosEmbarqueProblemas?: SimNao;
    trafegouAcostamento?: SimNao;
    velocidadeTrafegou?: SimNao;
    informacoesAdicionaisSugestoes?: string;
}

// --- Tutoriais e Documentos ---
export interface CreateTutorialDto {
    titulo: string;
    tipoUsuarioId?: number;
    texto?: string;
    video?: string;
}

export interface CreateDocumentoDto {
    nome: string;
    url?: string;
}

// --- Suporte ---
export interface EnviarSugestaoDto {
    mensagem: string;
    imagemUrl?: string;
}

// ============================================================================
// 4. DTOs DE RESPOSTA (RESPONSES)
// ============================================================================

export interface EnviarSenhaEmailResponse {
    error?: string;
    message: string;
}

export interface LoginResponse {
    access_token: string;
    expiresIn: string;
    usuario: {
        id: number;
        nome: string;
        email: string;
        celular?: string | null;
        congregacaoId: number;
        tipoUsuarioId: number;
        tipoUsuario: {
            id: number;
            nome: PerfilUsuario;
            descricao?: string | null;
        };
        congregacao?: {
            id: number;
            nome: string;
        };
    };
    permissoes: PermissaoNome[];
}

export interface AuthMeResponse {
    id: number;
    nome: string;
    email: string;
    celular?: string | null;
    congregacaoId: number;
    tipoUsuarioId: number;
    tipoUsuario: {
        id: number;
        nome: PerfilUsuario;
    };
    permissoes: PermissaoNome[];
}

// --- Resposta do Checklist ---
export interface ChecklistItemResponse {
    id: number;
    pessoaId: number;
    nome: string;
    menorIdade: boolean;
    carro?: string | null;
    diaSelecionado: string;
    ida: boolean;
    volta: boolean;
    observacao?: string | null;
    arranjoId: number;
    congregacaoId: number;
    statusPagamento: StatusPagamento;
}

export interface MarcarChecklistResponse {
    success: boolean;
    mensagem: string;
    item: NomeArranjoCongregacao;
}

// --- Relatórios Consolidados do Circuito ---
export interface RelatorioCircuitoEstatisticasResponse {
    eventoId: number;
    eventoTitulo: string;
    tipoEvento: TipoEvento;
    ano: string;
    totaisCircuito: {
        geral: number;
        sexta: number;
        sabado: number;
        domingo: number;
        menorIdade: {
            geral: number;
            sexta: number;
            sabado: number;
            domingo: number;
        };
    };
    congregações: Array<{
        congregacaoId: number;
        nome: string;
        totalPassageiros: number;
        sexta: number;
        sabado: number;
        domingo: number;
        menorIdade: {
            geral: number;
            sexta: number;
            sabado: number;
            domingo: number;
        };
    }>;
}

export interface RelatorioCircuitoFinanceiroResponse {
    eventoId: number;
    eventoTitulo: string;
    valorPassagem: number;
    totalDevidoCircuito: number;
    totalPagoCircuito: number;
    totalRestanteCircuito: number;
    congregações: Array<{
        congregacaoId: number;
        nome: string;
        totalPassageiros: number;
        totalPagantes: number;
        valorDevido: number;
        valorPago: number;
        valorRestante: number;
    }>;
}

// --- Relatórios Locais da Congregação ---
export interface RelatorioCongregacaoEstatisticasResponse {
    eventoId: number;
    congregacaoId: number;
    totalPessoas: number;
    quantidadeQuePagaram: number;
    quantidadeFaltaPagar: number;
    porDia: {
        sexta: number;
        sabado: number;
        domingo: number;
    };
}

export interface RelatorioCongregacaoFinanceiroResponse {
    eventoId: number;
    congregacaoId: number;
    valorPassagem: number;
    totalPassageiros: number;
    totalPagantes: number;
    custoTotal: number;
    totalPago: number;
    valorRestante: number;
    porFormaPagamento: Record<string, number>;
}

// --- Resposta Padrão de Suporte ---
export interface EnviarSugestaoResponse {
    success: boolean;
    message: string;
}

// ============================================================================
// 5. MAPEAMENTO DE CONTRATOS DOS ENDPOINTS (CLIENT TYPE DEFINITION)
// ============================================================================

export interface ApiEndpointsMap {
    // Autenticação
    'POST /api/auth/enviar-senha-email': {
        req: EnviarSenhaEmailDto;
        res: EnviarSenhaEmailResponse;
    };
    'POST /api/auth/login': {
        req: LoginDto;
        res: LoginResponse;
    };
    'POST /api/auth/refresh': {
        req: void;
        res: LoginResponse;
    };

    // Configurações Gerais
    'GET /api/configuracoes-gerais': {
        req: void;
        res: InformacaoGeral;
    };
    'PATCH /api/configuracoes-gerais': {
        req: UpdateConfiguracaoGeralDto;
        res: InformacaoGeral;
    };

    // Checklist
    'GET /api/checklist/:eventoId/:carro': {
        req: { dia?: DiaSemanaCongresso };
        res: ChecklistItemResponse[];
    };
    'PATCH /api/checklist/marcar': {
        req: MarcarChecklistDto;
        res: MarcarChecklistResponse;
    };

    // Relatórios
    'GET /api/relatorios/circuito/estatisticas': {
        req: { eventoId: number };
        res: RelatorioCircuitoEstatisticasResponse;
    };
    'GET /api/relatorios/circuito/financeiro': {
        req: { eventoId: number };
        res: RelatorioCircuitoFinanceiroResponse;
    };
    'GET /api/relatorios/congregacao/estatisticas': {
        req: { eventoId: number; congregacaoId: number };
        res: RelatorioCongregacaoEstatisticasResponse;
    };
    'GET /api/relatorios/congregacao/financeiro': {
        req: { eventoId: number; congregacaoId: number };
        res: RelatorioCongregacaoFinanceiroResponse;
    };

    // Suporte
    'POST /api/suporte/sugestao': {
        req: EnviarSugestaoDto;
        res: EnviarSugestaoResponse;
    };

    // Google Drive
    'POST /api/drive/upload': {
        req: FormData; // multipart/form-data com campo 'file'
        res: GoogleDriveFile;
    };
    'GET /api/drive/:id/stream': {
        req: { id: string };
        res: any; // Stream binário (PDF, Imagem, etc.)
    };
    'GET /api/drive/:id': {
        req: { id: string };
        res: GoogleDriveFile;
    };
    'GET /api/drive': {
        req: { nome?: string; page?: number; limit?: number };
        res: { data: GoogleDriveFile[]; meta: { total: number; page: number; limit: number; totalPages: number } };
    };
    'DELETE /api/drive/:id': {
        req: { id: string };
        res: { message: string };
    };
    'POST /api/drive/:id/link-publico': {
        req: { id: string };
        res: { webViewLink: string };
    };
}
