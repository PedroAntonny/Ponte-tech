'use client'

import { Task } from '@/types'
import { getStatusLabel, getPrioridadeLabel, formatDate } from '@/lib/utils'
import { Star, Edit, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import IconButton from '@/components/IconButton'

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: number) => void
  onToggleFavorite: (id: number) => void
}

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleFavorite,
}: TaskCardProps) {
  const statusClass = {
    Pendente: 'badge-pendente',
    EmProgresso: 'badge-em-progresso',
    Concluida: 'badge-concluida',
  }[task.status]

  const prioridadeClass = {
    Baixa: 'badge-baixa',
    Media: 'badge-media',
    Alta: 'badge-alta',
  }[task.prioridade]

  return (
    <div className="card h-full flex flex-col hover:shadow-lg transition-all duration-500 ease-in-out">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900 flex-1">
          {task.titulo}
        </h3>
        <IconButton
          onClick={() => onToggleFavorite(task.id)}
          variant="default"
          size="md"
          className="ml-2 flex-shrink-0"
          aria-label={
            task.favorita ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
          }
        >
          <Star
            className={cn(
              'w-5 h-5 transition-colors',
              task.favorita
                ? 'text-yellow-500 fill-yellow-500'
                : 'text-gray-400 hover:text-yellow-500',
            )}
          />
        </IconButton>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-2 min-h-[3.5rem]">
        {task.descricao}
      </p>

      <div className="flex flex-wrap gap-2 mb-4 min-h-[2.5rem] items-center">
        <span className={statusClass}>{getStatusLabel(task.status)}</span>
        <span className={prioridadeClass}>
          {getPrioridadeLabel(task.prioridade)}
        </span>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200 mt-auto">
        <span className="text-xs text-gray-500">
          {formatDate(task.created_at)}
        </span>
        <div className="flex items-center space-x-2">
          <IconButton
            onClick={() => onEdit(task)}
            variant="primary"
            size="sm"
            title="Editar"
            aria-label="Editar tarefa"
          >
            <Edit className="w-4 h-4" />
          </IconButton>
          <IconButton
            onClick={() => onDelete(task.id)}
            variant="danger"
            size="sm"
            title="Deletar"
            aria-label="Deletar tarefa"
          >
            <Trash2 className="w-4 h-4" />
          </IconButton>
        </div>
      </div>
    </div>
  )
}
