import {
    PrismaClient,
    TipoEvento,
    StatusPagamento,
    SimNao,
    AvaliacaoMotorista,
    AvaliacaoVeiculo,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Iniciando abastecimento completo de exemplo (Seed SCT-BA03)...');

    // ----------------------------------------------------------------
    // 1. CONFIGURAÇÕES GERAIS E FORMAS DE PAGAMENTO
    // ----------------------------------------------------------------
    await prisma.informacaoGeral.deleteMany();
    await prisma.informacaoGeral.create({
        data: {
            emailAdmin: 'ticobtj@gmail.com',
            idadeMinimaCobranca: 5, // menor ou igual a 5 anos não paga passagem
        },
    });

    const formasPagamento = await Promise.all([
        prisma.formaPagamento.upsert({ where: { id: 1 }, update: {}, create: { nome: 'PIX' } }),
        prisma.formaPagamento.upsert({ where: { id: 2 }, update: {}, create: { nome: 'Dinheiro' } }),
        prisma.formaPagamento.upsert({ where: { id: 3 }, update: {}, create: { nome: 'Transferência Bancária' } }),
        prisma.formaPagamento.upsert({ where: { id: 4 }, update: {}, create: { nome: 'Cartão de Débito' } }),
    ]);

    console.log('✅ Configurações gerais e formas de pagamento criadas');

    // ----------------------------------------------------------------
    // 2. AUDITÓRIOS E TIPOS MESTRES DE EVENTOS (4 AO ANO)
    // ----------------------------------------------------------------
    const auditorioA = await prisma.auditorio.upsert({
        where: { id: 1 },
        update: { nome: 'Auditório A', fusoHorario: '-01:00' },
        create: {
            nome: 'Auditório A',
            fusoHorario: '-01:00',
        },
    });

    const auditorioB = await prisma.auditorio.upsert({
        where: { id: 2 },
        update: { nome: 'Auditório B', fusoHorario: '+00:00' },
        create: {
            nome: 'Auditório B',
            fusoHorario: '+00:00',
        },
    });

    const tiposEventos = await Promise.all([
        prisma.eventoTipo.upsert({
            where: { nome: 'Assembleia de Circuito | Representante de betel' },
            update: {},
            create: {
                nome: 'Assembleia de Circuito | Representante de betel',
                tipo: TipoEvento.assembleia,
                horario: '09:30',
            },
        }),
        prisma.eventoTipo.upsert({
            where: { nome: 'Assembleia de Circuito | Superintendente de circuito' },
            update: {},
            create: {
                nome: 'Assembleia de Circuito | Superintendente de circuito',
                tipo: TipoEvento.assembleia,
                horario: '09:30',
            },
        }),
        prisma.eventoTipo.upsert({
            where: { nome: 'Congresso' },
            update: {},
            create: {
                nome: 'Congresso',
                tipo: TipoEvento.congresso,
                horario: '09:20',
            },
        }),
        prisma.eventoTipo.upsert({
            where: { nome: 'Congresso (visitante)' },
            update: {},
            create: {
                nome: 'Congresso (visitante)',
                tipo: TipoEvento.congresso,
                horario: '09:20',
            },
        }),
    ]);

    console.log('✅ Auditórios A e B e 4 tipos de eventos mestres criados');

    // ----------------------------------------------------------------
    // 3. CATÁLOGO COMPLETO DE PERMISSÕES GRANULARES (RBAC)
    // ----------------------------------------------------------------
    const permissoesDefinicoes = [
        // Configurações
        { nome: 'config_geral_ver', descricao: 'Visualizar configurações gerais do sistema' },
        { nome: 'config_geral_editar', descricao: 'Editar configurações gerais do sistema' },
        // Auditórios
        { nome: 'auditorio_ver', descricao: 'Visualizar auditórios' },
        { nome: 'auditorio_criar', descricao: 'Criar auditórios' },
        { nome: 'auditorio_editar', descricao: 'Editar auditórios' },
        { nome: 'auditorio_excluir', descricao: 'Excluir auditórios' },
        // Complexos
        { nome: 'complexo_ver', descricao: 'Visualizar complexos' },
        { nome: 'complexo_criar', descricao: 'Criar complexos' },
        { nome: 'complexo_editar', descricao: 'Editar complexos' },
        { nome: 'complexo_excluir', descricao: 'Excluir complexos' },
        // Tipos de Eventos (Mestres)
        { nome: 'evento_tipo_ver', descricao: 'Visualizar tipos mestres de eventos' },
        { nome: 'evento_tipo_criar', descricao: 'Criar tipos mestres de eventos' },
        { nome: 'evento_tipo_editar', descricao: 'Editar tipos mestres de eventos' },
        { nome: 'evento_tipo_excluir', descricao: 'Excluir tipos mestres de eventos' },
        // Eventos Anuais
        { nome: 'evento_ver', descricao: 'Visualizar eventos do ano' },
        { nome: 'evento_criar', descricao: 'Criar evento do ano e vincular dados' },
        { nome: 'evento_editar', descricao: 'Editar evento do ano' },
        { nome: 'evento_excluir', descricao: 'Excluir evento do ano' },
        // Congregações e Apanhas
        { nome: 'congregacao_ver', descricao: 'Visualizar congregações' },
        { nome: 'congregacao_criar', descricao: 'Criar congregações' },
        { nome: 'congregacao_editar', descricao: 'Editar congregações' },
        { nome: 'congregacao_excluir', descricao: 'Excluir congregações' },
        { nome: 'apanha_ver', descricao: 'Visualizar pontos de apanha' },
        { nome: 'apanha_criar', descricao: 'Criar pontos de apanha' },
        { nome: 'apanha_editar', descricao: 'Editar pontos de apanha' },
        { nome: 'apanha_excluir', descricao: 'Excluir pontos de apanha' },
        // Empresas (Bandeiras)
        { nome: 'empresa_ver', descricao: 'Visualizar empresas de transporte' },
        { nome: 'empresa_criar', descricao: 'Criar empresas de transporte' },
        { nome: 'empresa_editar', descricao: 'Editar empresas de transporte' },
        { nome: 'empresa_excluir', descricao: 'Excluir empresas de transporte' },
        // Usuários
        { nome: 'usuario_ver', descricao: 'Visualizar usuários' },
        { nome: 'usuario_criar', descricao: 'Criar usuários' },
        { nome: 'usuario_editar', descricao: 'Editar usuários' },
        { nome: 'usuario_excluir', descricao: 'Excluir usuários' },
        // Perfis e Permissões
        { nome: 'tipo_usuario_ver', descricao: 'Visualizar tipos de usuários/funções' },
        { nome: 'tipo_usuario_criar', descricao: 'Criar tipos de usuários/funções' },
        { nome: 'tipo_usuario_editar', descricao: 'Editar tipos de usuários/funções' },
        { nome: 'tipo_usuario_excluir', descricao: 'Excluir tipos de usuários/funções' },
        { nome: 'permissao_ver', descricao: 'Visualizar permissões do sistema' },
        { nome: 'permissao_criar', descricao: 'Criar novas permissões' },
        { nome: 'permissao_editar', descricao: 'Editar permissões' },
        { nome: 'permissao_excluir', descricao: 'Excluir permissões' },
        // Pessoas
        { nome: 'pessoa_ver', descricao: 'Visualizar pessoas cadastradas' },
        { nome: 'pessoa_criar', descricao: 'Criar pessoas' },
        { nome: 'pessoa_editar', descricao: 'Editar pessoas' },
        { nome: 'pessoa_excluir', descricao: 'Excluir pessoas' },
        // Arranjos e Pagamentos
        { nome: 'arranjo_ver', descricao: 'Visualizar arranjos de congregações' },
        { nome: 'arranjo_criar', descricao: 'Criar arranjos e incluir passageiros' },
        { nome: 'arranjo_editar', descricao: 'Editar arranjos e atualizar pagamentos' },
        { nome: 'arranjo_excluir', descricao: 'Excluir arranjos' },
        // Organização de Carros
        { nome: 'organizar_carro_ver', descricao: 'Visualizar organização de carros' },
        { nome: 'organizar_carro_criar', descricao: 'Criar distribuição de carros' },
        { nome: 'organizar_carro_editar', descricao: 'Editar alocação de passageiros e capitão no carro' },
        { nome: 'organizar_carro_excluir', descricao: 'Excluir organização de carro' },
        // Checklist de Passageiros
        { nome: 'checklist_ver', descricao: 'Visualizar checklist de chamada' },
        { nome: 'checklist_marcar', descricao: 'Marcar presença ida e volta no embarque' },
        // Controle de Qualidade
        { nome: 'controle_qualidade_ver', descricao: 'Visualizar fichas de controle de qualidade' },
        { nome: 'controle_qualidade_criar', descricao: 'Preencher ficha de controle de qualidade do ônibus' },
        { nome: 'controle_qualidade_editar', descricao: 'Editar ficha de controle de qualidade' },
        { nome: 'controle_qualidade_excluir', descricao: 'Excluir ficha de controle de qualidade' },
        // Documentos e Tutoriais
        { nome: 'documento_ver', descricao: 'Visualizar e baixar documentos' },
        { nome: 'documento_criar', descricao: 'Upload de novos documentos' },
        { nome: 'documento_editar', descricao: 'Editar documentos' },
        { nome: 'documento_excluir', descricao: 'Excluir documentos' },
        { nome: 'tutorial_ver', descricao: 'Visualizar tutoriais de uso' },
        { nome: 'tutorial_criar', descricao: 'Criar tutoriais' },
        { nome: 'tutorial_editar', descricao: 'Editar tutoriais' },
        { nome: 'tutorial_excluir', descricao: 'Excluir tutoriais' },
        // Relatórios e Estatísticas
        { nome: 'estatisticas_circuito_ver', descricao: 'Visualizar estatísticas e financeiro de todo o circuito' },
        { nome: 'estatisticas_congregacao_ver', descricao: 'Visualizar estatísticas e financeiro da congregação' },
    ];

    for (const p of permissoesDefinicoes) {
        await prisma.permissao.upsert({
            where: { nome: p.nome },
            update: { descricao: p.descricao },
            create: p,
        });
    }

    const todasPermissoes = await prisma.permissao.findMany();
    const permMap = new Map(todasPermissoes.map((p) => [p.nome, p.id]));
    const getIds = (nomes: string[]) => nomes.map((n) => permMap.get(n)!).filter(Boolean);

    console.log(`✅ ${todasPermissoes.length} permissões cadastradas`);

    // ----------------------------------------------------------------
    // 4. OS 4 TIPOS OFICIAIS DE USUÁRIOS
    // ----------------------------------------------------------------
    await prisma.usuarioTipoPermissao.deleteMany();

    // 4.1 Admin - Acesso a todas as permissões
    const tipoAdmin = await prisma.tipoUsuario.upsert({
        where: { nome: 'Admin' },
        update: { descricao: 'Acesso total e configurações do sistema' },
        create: { nome: 'Admin', descricao: 'Acesso total e configurações do sistema' },
    });
    await prisma.usuarioTipoPermissao.createMany({
        data: todasPermissoes.map((p) => ({ usuarioTipoId: tipoAdmin.id, permissaoId: p.id })),
    });

    // 4.2 SCT circuito - Gestão macro do circuito
    const tipoCircuito = await prisma.tipoUsuario.upsert({
        where: { nome: 'SCT circuito' },
        update: { descricao: 'Responsável pelo gerenciamento do circuito e eventos' },
        create: { nome: 'SCT circuito', descricao: 'Responsável pelo gerenciamento do circuito e eventos' },
    });
    const permsCircuito = getIds([
        'auditorio_ver',
        'complexo_ver', 'complexo_criar', 'complexo_editar', 'complexo_excluir',
        'evento_tipo_ver',
        'evento_ver', 'evento_criar', 'evento_editar',
        'congregacao_ver', 'congregacao_criar', 'congregacao_editar',
        'apanha_ver', 'apanha_criar', 'apanha_editar',
        'empresa_ver', 'empresa_criar', 'empresa_editar', 'empresa_excluir',
        'usuario_ver', 'usuario_criar', 'usuario_editar',
        'pessoa_ver',
        'arranjo_ver',
        'organizar_carro_ver', 'organizar_carro_criar', 'organizar_carro_editar',
        'checklist_ver',
        'controle_qualidade_ver',
        'documento_ver', 'documento_criar', 'documento_editar', 'documento_excluir',
        'tutorial_ver',
        'estatisticas_circuito_ver', 'estatisticas_congregacao_ver',
    ]);
    await prisma.usuarioTipoPermissao.createMany({
        data: permsCircuito.map((pid) => ({ usuarioTipoId: tipoCircuito.id, permissaoId: pid })),
    });

    // 4.3 SCT congregação - Gestão local de passageiros e carros da congregação
    const tipoCongregacao = await prisma.tipoUsuario.upsert({
        where: { nome: 'SCT congregação' },
        update: { descricao: 'Responsável pelo transporte de cada congregação' },
        create: { nome: 'SCT congregação', descricao: 'Responsável pelo transporte de cada congregação' },
    });
    const permsCongregacao = getIds([
        'evento_ver',
        'congregacao_ver',
        'apanha_ver',
        'usuario_ver', 'usuario_criar', 'usuario_editar',
        'pessoa_ver', 'pessoa_criar', 'pessoa_editar',
        'arranjo_ver', 'arranjo_criar', 'arranjo_editar', 'arranjo_excluir',
        'organizar_carro_ver', 'organizar_carro_criar', 'organizar_carro_editar',
        'checklist_ver', 'checklist_marcar',
        'controle_qualidade_ver',
        'documento_ver',
        'tutorial_ver',
        'estatisticas_congregacao_ver',
    ]);
    await prisma.usuarioTipoPermissao.createMany({
        data: permsCongregacao.map((pid) => ({ usuarioTipoId: tipoCongregacao.id, permissaoId: pid })),
    });

    // 4.4 Capitão - Operacional móvel no ônibus
    const tipoCapitao = await prisma.tipoUsuario.upsert({
        where: { nome: 'Capitão' },
        update: { descricao: 'Responsável na viagem do ônibus (checklist e qualidade)' },
        create: { nome: 'Capitão', descricao: 'Responsável na viagem do ônibus (checklist e qualidade)' },
    });
    const permsCapitao = getIds([
        'evento_ver',
        'apanha_ver',
        'organizar_carro_ver',
        'checklist_ver', 'checklist_marcar',
        'controle_qualidade_ver', 'controle_qualidade_criar', 'controle_qualidade_editar',
        'documento_ver',
        'tutorial_ver',
    ]);
    await prisma.usuarioTipoPermissao.createMany({
        data: permsCapitao.map((pid) => ({ usuarioTipoId: tipoCapitao.id, permissaoId: pid })),
    });

    console.log('✅ 4 Tipos de usuário vinculados às suas permissões');

    // ----------------------------------------------------------------
    // 5. CONGREGAÇÕES E PONTOS DE APANHA
    // ----------------------------------------------------------------
    const congCentral = await prisma.congregacao.upsert({
        where: { nome: 'Congregação Central' },
        update: {},
        create: { nome: 'Congregação Central' },
    });
    const congNorte = await prisma.congregacao.upsert({
        where: { nome: 'Congregação Norte' },
        update: {},
        create: { nome: 'Congregação Norte' },
    });
    const congSul = await prisma.congregacao.upsert({
        where: { nome: 'Congregação Sul' },
        update: {},
        create: { nome: 'Congregação Sul' },
    });

    // Remove apanhas antigas de teste se existirem para recriar
    await prisma.organizarCarroApanha.deleteMany();
    await prisma.apanha.deleteMany();

    const apanha1 = await prisma.apanha.create({
        data: { local: 'Praça da Matriz (Em frente à Igreja)', congregacaoId: congCentral.id },
    });
    const apanha2 = await prisma.apanha.create({
        data: { local: 'Salão do Reino Central (Rua das Flores, 100)', congregacaoId: congCentral.id },
    });
    await prisma.apanha.create({
        data: { local: 'Posto Shell Norte - Av. Principal', congregacaoId: congNorte.id },
    });

    console.log('✅ Congregações e pontos de apanha configurados');

    // ----------------------------------------------------------------
    // 6. EMPRESA DE TRANSPORTE (BANDEIRA)
    // ----------------------------------------------------------------
    const empresaOnibus = await prisma.empresa.upsert({
        where: { email: 'contato@viacaobahia.com.br' },
        update: {},
        create: {
            nome: 'Viação Bahia Express',
            telefone: '71988887777',
            email: 'contato@viacaobahia.com.br',
            valorOnibus: 2300.00, // Custo do ônibus
            valorPassagem: 50.00, // 2300 / 46 = 50.00
            transferenciaBancaria: 'Banco do Brasil - Agência: 1234-5 | Conta Corrente: 98765-4 | Chave PIX: contato@viacaobahia.com.br',
        },
    });

    // ----------------------------------------------------------------
    // 7. USUÁRIOS DE DEMONSTRAÇÃO
    // ----------------------------------------------------------------
    const SALT_ROUNDS = 10;
    const senhaAdmin = await bcrypt.hash('Admin@123', SALT_ROUNDS);
    const senhaPadrao = await bcrypt.hash('Sct@2026', SALT_ROUNDS);

    // 7.1 Admin: ticobtj@gmail.com
    await prisma.usuario.upsert({
        where: { email: 'ticobtj@gmail.com' },
        update: {
            tipoUsuarioId: tipoAdmin.id,
            congregacaoId: congCentral.id,
        },
        create: {
            nome: 'Administrador',
            email: 'ticobtj@gmail.com',
            celular: '71999990000',
            senha: senhaAdmin,
            senhaCreate: new Date(),
            congregacaoId: congCentral.id,
            tipoUsuarioId: tipoAdmin.id,
        },
    });

    // 7.2 SCT Circuito
    const userCircuito = await prisma.usuario.upsert({
        where: { email: 'circuito@sct.com' },
        update: { tipoUsuarioId: tipoCircuito.id },
        create: {
            nome: 'Irmão Responsável do Circuito',
            email: 'circuito@sct.com',
            celular: '71999990002',
            senha: senhaPadrao,
            senhaCreate: new Date(),
            congregacaoId: congCentral.id,
            tipoUsuarioId: tipoCircuito.id,
        },
    });

    // 7.3 SCT Congregação
    const userCongregacao = await prisma.usuario.upsert({
        where: { email: 'central@sct.com' },
        update: { tipoUsuarioId: tipoCongregacao.id },
        create: {
            nome: 'Responsável Congregação Central',
            email: 'central@sct.com',
            celular: '71999990003',
            senha: senhaPadrao,
            senhaCreate: new Date(),
            congregacaoId: congCentral.id,
            tipoUsuarioId: tipoCongregacao.id,
        },
    });

    // 7.4 Capitão
    const userCapitao = await prisma.usuario.upsert({
        where: { email: 'capitao@sct.com' },
        update: { tipoUsuarioId: tipoCapitao.id },
        create: {
            nome: 'Marcos Capitão',
            email: 'capitao@sct.com',
            celular: '71999990004',
            senha: senhaPadrao,
            senhaCreate: new Date(),
            congregacaoId: congCentral.id,
            tipoUsuarioId: tipoCapitao.id,
        },
    });

    console.log('✅ Usuários de demonstração criados');

    // ----------------------------------------------------------------
    // 8. PESSOAS CADASTRADAS (FAMÍLIAS DA CONGREGAÇÃO CENTRAL)
    // ----------------------------------------------------------------
    // Limpeza de tabelas dependentes para permitir seed idempotente
    await prisma.controleQualidade.deleteMany();
    await prisma.organizarCarroApanha.deleteMany();
    await prisma.organizarCarro.deleteMany();
    await prisma.pagamentoArranjoCongregacao.deleteMany();
    await prisma.nomeArranjoCongregacao.deleteMany();
    await prisma.arranjoCongregacao.deleteMany();
    await prisma.eventoCongregacao.deleteMany();
    await prisma.evento.deleteMany();
    await prisma.pessoa.deleteMany();

    const pessoaPai = await prisma.pessoa.create({
        data: { nome: 'Carlos Silva (Pai)', congregacaoId: congCentral.id },
    });
    const pessoaMae = await prisma.pessoa.create({
        data: { nome: 'Ana Silva (Mãe)', congregacaoId: congCentral.id },
    });
    const pessoaFilhoMenor = await prisma.pessoa.create({
        data: { nome: 'Lucas Silva (Filho - 4 anos)', congregacaoId: congCentral.id },
    });
    const pessoaSolteiro = await prisma.pessoa.create({
        data: { nome: 'Roberto Alves', congregacaoId: congCentral.id },
    });

    // ----------------------------------------------------------------
    // 9. EVENTO ATIVO DO ANO (2026) E VINCULAÇÃO DE CONGREGAÇÕES
    // ----------------------------------------------------------------
    const eventoCongresso2026 = await prisma.evento.create({
        data: {
            eventoTipoId: tiposEventos[2].id, // Congresso
            auditorioId: auditorioA.id, // Vinculado ao Auditório A
            ano: '2026',
            valor: 50.00,
            dataEvento: new Date('2026-11-20'),
            dataLimiteNome: new Date('2026-10-25'),
            dataLimitePagamento: new Date('2026-11-05'),
            dataLimiteDeposito: new Date('2026-11-10'),
            horarioSaidaOnibus: '06:00',
        },
    });

    await prisma.eventoCongregacao.createMany({
        data: [
            { eventoId: eventoCongresso2026.id, congregacaoId: congCentral.id },
            { eventoId: eventoCongresso2026.id, congregacaoId: congNorte.id },
            { eventoId: eventoCongresso2026.id, congregacaoId: congSul.id },
        ],
    });

    console.log('✅ Evento 2026 e congregações participantes cadastrados');

    // ----------------------------------------------------------------
    // 10. ARRANJOS DE PASSAGEIROS E PAGAMENTOS (EXEMPLO DE FAMÍLIA)
    // ----------------------------------------------------------------
    // Arranjo Família Silva (2 pagantes de R$ 50 + 1 menor gratuito = R$ 100,00)
    const arranjoFamiliaSilva = await prisma.arranjoCongregacao.create({
        data: {
            congregacaoId: congCentral.id,
            eventoId: eventoCongresso2026.id,
            status: StatusPagamento.pago,
            dataPago: new Date('2026-10-15'),
            observacoes: 'Família vai nos 3 dias. Pagamento via PIX confirmado.',
            criadoPor: userCongregacao.id,
            atualizadoPor: userCongregacao.id,
        },
    });

    await prisma.nomeArranjoCongregacao.createMany({
        data: [
            {
                pessoaId: pessoaPai.id,
                arranjoCongregacaoId: arranjoFamiliaSilva.id,
                menorIdade: false,
                sexta: true, sabado: true, domingo: true,
                carro: '01', carroSexta: '01', carroSabado: '01', carroDomingo: '01',
                ida: true, volta: true,
            },
            {
                pessoaId: pessoaMae.id,
                arranjoCongregacaoId: arranjoFamiliaSilva.id,
                menorIdade: false,
                sexta: true, sabado: true, domingo: true,
                carro: '01', carroSexta: '01', carroSabado: '01', carroDomingo: '01',
                ida: true, volta: true,
            },
            {
                pessoaId: pessoaFilhoMenor.id,
                arranjoCongregacaoId: arranjoFamiliaSilva.id,
                menorIdade: true, // Menor de idade (isento)
                sexta: true, sabado: true, domingo: true,
                carro: '01', carroSexta: '01', carroSabado: '01', carroDomingo: '01',
                ida: true, volta: true,
                observacao: 'Criança no colo',
            },
        ],
    });

    // Pagamento do arranjo (R$ 100,00 via PIX)
    await prisma.pagamentoArranjoCongregacao.create({
        data: {
            arranjoCongregacaoId: arranjoFamiliaSilva.id,
            formaPagamentoId: formasPagamento[0].id, // PIX
            valor: 100.00,
        },
    });

    // Arranjo Avulso Pendente
    const arranjoPendente = await prisma.arranjoCongregacao.create({
        data: {
            congregacaoId: congCentral.id,
            eventoId: eventoCongresso2026.id,
            status: StatusPagamento.pendente,
            observacoes: 'Aguardando confirmação de pagamento em dinheiro',
            criadoPor: userCongregacao.id,
        },
    });

    await prisma.nomeArranjoCongregacao.create({
        data: {
            pessoaId: pessoaSolteiro.id,
            arranjoCongregacaoId: arranjoPendente.id,
            menorIdade: false,
            sexta: true, sabado: true, domingo: true,
            carro: '01',
            ida: false, volta: false,
        },
    });

    console.log('✅ Arranjos, passageiros e pagamentos registrados');

    // ----------------------------------------------------------------
    // 11. ORGANIZAÇÃO DE CARROS (ÔNIBUS 01) COM CAPITÃO E APANHAS
    // ----------------------------------------------------------------
    const carro01 = await prisma.organizarCarro.create({
        data: {
            capitaoId: userCapitao.id,
            eventoId: eventoCongresso2026.id,
            congregacaoId: congCentral.id,
            carro: '01',
            dia: 'TODOS',
        },
    });

    await prisma.organizarCarroApanha.createMany({
        data: [
            { organizarCarroId: carro01.id, apanhaId: apanha1.id },
            { organizarCarroId: carro01.id, apanhaId: apanha2.id },
        ],
    });

    // ----------------------------------------------------------------
    // 12. FICHA DE CONTROLE DE QUALIDADE (PREENCHIDA PELO CAPITÃO)
    // ----------------------------------------------------------------
    await prisma.controleQualidade.create({
        data: {
            organizarCarroId: carro01.id,
            empresa: empresaOnibus.nome,
            placa: 'PKB-4020',
            numeroOnibus: '102',
            motorista: 'Sr. José Carlos',
            telefoneMotorista: '71991234567',
            aparenciaMotorista: AvaliacaoMotorista.EXCELENTE,
            educacao: AvaliacaoMotorista.EXCELENTE,
            condicaoPneus: AvaliacaoVeiculo.BOA,
            limpezaCarro: AvaliacaoVeiculo.EXCELENTE,
            extintorIncendioDisponivel: SimNao.SIM,
            problemasQuantoHorario: SimNao.NAO,
            pontosEmbarqueProblemas: SimNao.NAO,
            trafegouAcostamento: SimNao.NAO,
            velocidadeTrafegou: SimNao.SIM,
            informacoesAdicionaisSugestoes: 'Viagem muito tranquila e pontual. Ar-condicionado funcionando bem.',
        },
    });

    console.log('✅ Carro 01 organizado e Ficha de Controle de Qualidade criada');

    // ----------------------------------------------------------------
    // 13. TUTORIAIS E DOCUMENTOS
    // ----------------------------------------------------------------
    await prisma.tutorial.deleteMany();
    await prisma.tutorial.createMany({
        data: [
            {
                titulo: 'Como realizar o checklist de embarque',
                tipoUsuarioId: tipoCapitao.id,
                texto: 'Abra o menu de checklist no seu smartphone, selecione o carro e marque os passageiros presentes.',
            },
            {
                titulo: 'Como cadastrar famílias e pagamentos',
                tipoUsuarioId: tipoCongregacao.id,
                texto: 'Ao cadastrar passageiros, agrupe membros da mesma família para facilitar a cobrança conjunta.',
            },
            {
                titulo: 'Visão geral do circuito e relatórios',
                tipoUsuarioId: tipoCircuito.id,
                texto: 'Acompanhe a tabela financeira com os depósitos consolidados de cada congregação participante.',
            },
        ],
    });

    await prisma.documento.deleteMany();
    await prisma.documento.create({
        data: {
            nome: 'Instruções para os Capitães de Ônibus 2026.pdf',
            url: 'https://exemplo.com/documentos/instrucoes-capitaes-2026.pdf',
        },
    });

    console.log('\n🎉 Abastecimento concluído com sucesso!');
    console.log('\n📋 Credenciais para acesso:');
    console.log('   1. Admin:            ticobtj@gmail.com   / Admin@123');
    console.log('   2. SCT Circuito:     circuito@sct.com    / Sct@2026');
    console.log('   3. SCT Congregação:  central@sct.com     / Sct@2026');
    console.log('   4. Capitão:          capitao@sct.com     / Sct@2026');
    console.log('\n🏢 Auditórios cadastrados:');
    console.log('   • Auditório A (-01:00)');
    console.log('   • Auditório B (+00:00)');
}

main()
    .catch((e) => {
        console.error('❌ Erro no seed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });