export type Status = 'Pendente' | 'EmProgresso' | 'Concluida'
export type Prioridade = 'Baixa' | 'Media' | 'Alta'

export interface User {
  id: number
  nome: string
  email: string
  created_at: string
}

export interface Task {
  id: number
  titulo: string
  descricao: string
  status: Status
  prioridade: Prioridade
  favorita: boolean
  criador_id: number
  created_at: string
  updated_at: string
  criador?: User
}

export interface TasksResponse {
  data: Task[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface DashboardData {
  contadores: {
    pendentes: number
    emProgresso: number
    concluidas: number
    total: number
    favoritas: number
  }
  tarefasRecentes: Task[]
}

export interface AuthResponse {
  user: User
  access_token: string
}
