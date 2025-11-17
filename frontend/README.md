# PonteTech Frontend

Frontend do Sistema de Gerenciamento de Tarefas construído com Next.js 14, TypeScript e TailwindCSS.

## 🚀 Tecnologias

- **Next.js 14** - App Router
- **TypeScript** - Tipagem estática
- **TailwindCSS** - Estilização
- **Zod** - Validação de formulários
- **React Hook Form** - Gerenciamento de formulários
- **Fetch API** - Requisições HTTP nativas
- **Sonner** - Toasts acessíveis e ricos
- **Lucide React** - Ícones

## 📦 Instalação

```bash
yarn install
```

## 🔧 Configuração

Crie um arquivo `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

> Quando executado via Docker Compose, essa variável já é definida automaticamente. Em desenvolvimento local sem Docker, utilize o arquivo acima.

## 🚀 Executar

**Desenvolvimento:**

```bash
yarn dev
```

**Produção:**

```bash
yarn build
yarn start
```

**Docker:**

```bash
docker build -t pontetech-frontend .
docker run -p 3001:3001 pontetech-frontend
```

## 📱 Páginas

- `/` - Redirect para login ou dashboard
- `/login` - Login de usuário
- `/cadastro` - Registro de novo usuário
- `/dashboard` - Dashboard com filtros, favoritos e paginação (9 cards/página)
- `/tasks/new` - Criar nova tarefa
- `/tasks/[id]/edit` - Editar tarefa existente

## 🎨 Componentes

- `Navbar` - Barra de navegação com logout
- `TaskCard` - Card de tarefa com ações
- `StatsCard` - Card de estatísticas
- `Button` & `IconButton` - Botões reutilizáveis com variantes
- `Input`, `Textarea`, `Select` - Campos de formulário padronizados

## 🔐 Autenticação

O sistema usa JWT armazenado no localStorage. O Context `AuthContext` gerencia o estado de autenticação global.

## 📱 Responsividade

Todas as páginas são responsivas e funcionam em:

- 📱 Mobile (320px+)
- 📱 Tablet (768px+)
- 💻 Desktop (1024px+)

## 🎨 Design System

Classes utilitárias disponíveis:

- `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-danger` - Botões
- `.input` - Inputs
- `.card` - Cards
- `.badge-*` - Badges de status/prioridade

## 📄 Licença

MIT
