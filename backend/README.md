# PonteTech - Backend API

Sistema de Gerenciamento de Tarefas - API RESTful construída com NestJS, Prisma e PostgreSQL.

## 🚀 Tecnologias

- **NestJS** - Framework Node.js progressivo
- **Prisma** - ORM moderno para PostgreSQL
- **PostgreSQL** - Banco de dados relacional
- **JWT** - Autenticação via tokens
- **bcrypt** - Hash de senhas
- **class-validator** - Validação de DTOs
- **Jest** - Testes unitários

## 📋 Pré-requisitos

- Node.js 18+ ou Docker
- PostgreSQL 14+ (ou usar via Docker)
- npm ou yarn

## 🔧 Instalação Local

1. **Instalar dependências:**

```bash
npm install
```

2. **Configurar variáveis de ambiente:**

```bash
cp .env.example .env
# Editar .env com suas configurações
```

3. **Gerar Prisma Client:**

```bash
npm run prisma:generate
```

4. **Executar migrations:**

```bash
npm run prisma:migrate
```

5. **Popular banco com dados de teste:**

```bash
npm run prisma:seed
```

6. **Iniciar servidor:**

```bash
npm run start:dev
```

A API estará disponível em: `http://localhost:3000/api`

## 🐳 Docker

Executar com Docker Compose (recomendado):

```bash
cd ..
docker-compose up
```

## 📚 Endpoints da API

### Autenticação

- `POST /api/auth/register` - Cadastrar novo usuário
- `POST /api/auth/login` - Login e obter token JWT

### Tarefas (Requer autenticação)

- `GET /api/tasks` - Listar tarefas (com filtros e paginação)
- `POST /api/tasks` - Criar nova tarefa
- `GET /api/tasks/:id` - Detalhes de uma tarefa
- `PUT /api/tasks/:id` - Atualizar tarefa
- `DELETE /api/tasks/:id` - Deletar tarefa
- `PATCH /api/tasks/:id/favorite` - Marcar/desmarcar como favorita

### Dashboard

- `GET /api/dashboard` - Estatísticas e tarefas recentes

## 🔐 Autenticação

Todos os endpoints (exceto register e login) requerem token JWT no header:

```
Authorization: Bearer <seu-token-jwt>
```

## 📊 Filtros e Paginação

A listagem de tarefas suporta os seguintes parâmetros:

- `status` - Pendente, EmProgresso, Concluida
- `prioridade` - Baixa, Media, Alta
- `favorita` - true/false
- `page` - Número da página (padrão: 1)
- `limit` - Itens por página (padrão: 9)
- `sortBy` - Campo para ordenar (padrão: created_at)
- `order` - asc/desc (padrão: desc)

Exemplo:

```
GET /api/tasks?status=Pendente&prioridade=Alta&page=1&limit=9
```

## 🧪 Testes

Executar testes unitários:

```bash
npm run test
```

Cobertura de testes:

```bash
npm run test:cov
```

## 👤 Usuários de Teste

Após o seed, você pode usar:

- **Email:** admin@teste.com | **Senha:** Teste@123
- **Email:** joao@teste.com | **Senha:** Teste@123
- **Email:** maria@teste.com | **Senha:** Teste@123

O seed cria 12 tarefas distribuídas entre esses usuários, cobrindo diferentes status, prioridades e favoritos para facilitar os testes de paginação.

## 📝 Validações

### Cadastro de Usuário

- Nome: mínimo 3 caracteres
- Email: formato válido e único
- Senha: mínimo 8 caracteres, 1 letra e 1 número

### Tarefas

- Título: 3 a 100 caracteres
- Descrição: 10 a 500 caracteres
- Status: Pendente, Em Progresso, Concluída
- Fluxo de status: Não pode voltar de Concluída

## 🛠️ Scripts Disponíveis

- `npm run start:dev` - Modo desenvolvimento com hot reload
- `npm run build` - Build de produção
- `npm run start:prod` - Executar build de produção
- `npm run test` - Executar testes
- `npm run test:cov` - Testes com cobertura
- `npm run prisma:generate` - Gerar Prisma Client
- `npm run prisma:migrate` - Executar migrations
- `npm run prisma:studio` - Abrir Prisma Studio
- `npm run prisma:seed` - Popular banco de dados

## 📄 Licença

MIT
