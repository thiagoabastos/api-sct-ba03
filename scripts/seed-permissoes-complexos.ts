import { PrismaClient, Permissao } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando cadastro de permissões de complexos...');

  const permissoesDefinicoes = [
    { nome: 'complexo_ver', descricao: 'Visualizar complexos' },
    { nome: 'complexo_criar', descricao: 'Criar complexos' },
    { nome: 'complexo_editar', descricao: 'Editar complexos' },
    { nome: 'complexo_excluir', descricao: 'Excluir complexos' },
  ];

  const permissoesCriadas: Permissao[] = [];
  for (const def of permissoesDefinicoes) {
    const permissao = await prisma.permissao.upsert({
      where: { nome: def.nome },
      update: { descricao: def.descricao },
      create: { nome: def.nome, descricao: def.descricao },
    });
    permissoesCriadas.push(permissao);
    console.log(`Permissão sincronizada: ${permissao.nome}`);
  }

  // Perfis que devem receber as permissões
  const perfisParaVincular = ['Admin', 'SCT circuito'];

  for (const nomePerfil of perfisParaVincular) {
    const tipo = await prisma.tipoUsuario.findUnique({
      where: { nome: nomePerfil },
    });

    if (!tipo) {
      console.log(`Perfil "${nomePerfil}" não encontrado. Pulando.`);
      continue;
    }

    for (const perm of permissoesCriadas) {
      await prisma.usuarioTipoPermissao.upsert({
        where: {
          usuarioTipoId_permissaoId: {
            usuarioTipoId: tipo.id,
            permissaoId: perm.id,
          },
        },
        update: {},
        create: {
          usuarioTipoId: tipo.id,
          permissaoId: perm.id,
        },
      });
    }
    console.log(`Permissões vinculadas com sucesso ao perfil: ${nomePerfil}`);
  }

  console.log('Permissões de complexos cadastradas e associadas com sucesso!');
}

main()
  .catch((e) => {
    console.error('Erro ao cadastrar permissões de complexos:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
