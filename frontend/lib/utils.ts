import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getStatusLabel(status: string): string {
  const statusMap: Record<string, string> = {
    Pendente: 'Pendente',
    EmProgresso: 'Em Progresso',
    Concluida: 'Concluída',
  }
  return statusMap[status] || status
}

export function getPrioridadeLabel(prioridade: string): string {
  const prioridadeMap: Record<string, string> = {
    Baixa: 'Baixa',
    Media: 'Média',
    Alta: 'Alta',
  }
  return prioridadeMap[prioridade] || prioridade
}
