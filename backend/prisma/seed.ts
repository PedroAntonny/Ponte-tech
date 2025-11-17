import { PrismaClient, Status, Prioridade } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Iniciando seed do banco de dados...')

  await prisma.tarefa.deleteMany()
  await prisma.usuario.deleteMany()

  console.log('Dados antigos removidos')

  // Criar 3 usuários de teste
  const senhaHash = await bcrypt.hash('Teste@123', 10)

  const usuario1 = await prisma.usuario.create({
    data: {
      nome: 'Admin Teste',
      email: 'admin@teste.com',
      senha: senhaHash,
    },
  })

  const usuario2 = await prisma.usuario.create({
    data: {
      nome: 'João Silva',
      email: 'joao@teste.com',
      senha: senhaHash,
    },
  })

  const usuario3 = await prisma.usuario.create({
    data: {
      nome: 'Maria Santos',
      email: 'maria@teste.com',
      senha: senhaHash,
    },
  })

  console.log('3 usuários criados')
  console.log('Email: admin@teste.com | Senha: Teste@123')
  console.log('Email: joao@teste.com | Senha: Teste@123')
  console.log('Email: maria@teste.com | Senha: Teste@123')

  await prisma.tarefa.createMany({
    data: [
      {
        titulo: 'Configurar projeto',
        descricao:
          'Criar estrutura inicial do projeto com todas as dependências necessárias',
        status: Status.Concluida,
        prioridade: Prioridade.Alta,
        criador_id: usuario1.id,
        favorita: true,
      },
      {
        titulo: 'Implementar autenticação',
        descricao:
          'Criar sistema de login e registro com JWT e validações completas',
        status: Status.EmProgresso,
        prioridade: Prioridade.Alta,
        criador_id: usuario1.id,
        favorita: true,
      },
      {
        titulo: 'Criar dashboard',
        descricao:
          'Página principal com lista de tarefas e estatísticas do usuário',
        status: Status.Pendente,
        prioridade: Prioridade.Media,
        criador_id: usuario1.id,
        favorita: false,
      },
      {
        titulo: 'Adicionar filtros',
        descricao:
          'Filtrar tarefas por status, prioridade e favoritas com paginação',
        status: Status.Pendente,
        prioridade: Prioridade.Baixa,
        criador_id: usuario2.id,
        favorita: false,
      },
      {
        titulo: 'Escrever testes',
        descricao: 'Testes unitários do backend com cobertura mínima de 40%',
        status: Status.Pendente,
        prioridade: Prioridade.Alta,
        criador_id: usuario2.id,
        favorita: true,
      },
      {
        titulo: 'Dockerizar aplicação',
        descricao:
          'Criar Docker Compose para rodar backend, frontend e banco de dados',
        status: Status.Pendente,
        prioridade: Prioridade.Media,
        criador_id: usuario2.id,
        favorita: false,
      },
      {
        titulo: 'Documentar API',
        descricao:
          'Escrever README completo com todas as instruções de setup e uso',
        status: Status.Pendente,
        prioridade: Prioridade.Alta,
        criador_id: usuario3.id,
        favorita: false,
      },
      {
        titulo: 'Corrigir bugs',
        descricao: 'Revisar e corrigir problemas encontrados durante os testes',
        status: Status.Pendente,
        prioridade: Prioridade.Baixa,
        criador_id: usuario3.id,
        favorita: false,
      },
      {
        titulo: 'Refatorar componentes',
        descricao:
          'Melhorar componentes compartilhados para reduzir duplicidade',
        status: Status.EmProgresso,
        prioridade: Prioridade.Media,
        criador_id: usuario1.id,
        favorita: false,
      },
      {
        titulo: 'Criar relatórios',
        descricao: 'Implementar página de relatórios com filtros avançados',
        status: Status.Pendente,
        prioridade: Prioridade.Alta,
        criador_id: usuario2.id,
        favorita: true,
      },
      {
        titulo: 'Configurar monitoramento',
        descricao: 'Adicionar métricas básicas de saúde do sistema',
        status: Status.Pendente,
        prioridade: Prioridade.Media,
        criador_id: usuario3.id,
        favorita: false,
      },
      {
        titulo: 'Revisar documentação',
        descricao: 'Atualizar guias internos com as últimas decisões técnicas',
        status: Status.Concluida,
        prioridade: Prioridade.Baixa,
        criador_id: usuario1.id,
        favorita: false,
      },
    ],
  })

  console.log('12 tarefas criadas')
  console.log('Seed concluído com sucesso!')
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
