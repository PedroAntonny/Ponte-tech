'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { taskSchema, TaskInput } from '@/lib/validations'
import api from '@/lib/api'
import { Task } from '@/types'
import Navbar from '@/components/Navbar'
import Button from '@/components/Button'
import IconButton from '@/components/IconButton'
import Input from '@/components/Input'
import Textarea from '@/components/Textarea'
import Select from '@/components/Select'
import { ArrowLeft, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export default function EditTaskPage() {
  const router = useRouter()
  const params = useParams()
  const taskId = params.id as string

  const [task, setTask] = useState<Task | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchingTask, setFetchingTask] = useState(true)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TaskInput>({
    resolver: zodResolver(taskSchema),
  })

  const fetchTask = useCallback(async () => {
    try {
      const response = await api.get<Task>(`/tasks/${taskId}`)
      setTask(response)
      reset({
        titulo: response.titulo,
        descricao: response.descricao,
        status: response.status,
        prioridade: response.prioridade,
      })
    } catch (err: any) {
      setError('Erro ao carregar tarefa')
    } finally {
      setFetchingTask(false)
    }
  }, [taskId, reset])

  useEffect(() => {
    fetchTask()
  }, [fetchTask])

  async function onSubmit(data: TaskInput) {
    try {
      setError('')
      setLoading(true)
      await api.put(`/tasks/${taskId}`, data)
      toast.success('Tarefa atualizada com sucesso!')
      router.push('/dashboard')
    } catch (err: any) {
      const message = err.response?.data?.message || err.message
      if (Array.isArray(message)) {
        const combined = message.join(', ')
        setError(combined)
        toast.error(combined)
      } else {
        const fallback = message || 'Erro ao atualizar tarefa'
        setError(fallback)
        toast.error(fallback)
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleToggleFavorite() {
    if (!task) return
    try {
      await api.patch(`/tasks/${taskId}/favorite`)
      const updated = { ...task, favorita: !task.favorita }
      setTask(updated)
      toast.success(
        updated.favorita
          ? 'Tarefa adicionada aos favoritos'
          : 'Tarefa removida dos favoritos',
      )
    } catch (err) {
      toast.error('Erro ao atualizar favorita')
    }
  }

  if (fetchingTask) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button
          onClick={() => router.back()}
          variant="ghost"
          size="sm"
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Voltar</span>
        </Button>

        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Editar Tarefa</h1>
            {task && (
              <IconButton
                onClick={handleToggleFavorite}
                variant="default"
                size="md"
                title={
                  task.favorita
                    ? 'Remover dos favoritos'
                    : 'Adicionar aos favoritos'
                }
                aria-label={
                  task.favorita
                    ? 'Remover dos favoritos'
                    : 'Adicionar aos favoritos'
                }
              >
                <Star
                  className={cn(
                    'w-6 h-6',
                    task.favorita
                      ? 'text-yellow-500 fill-yellow-500'
                      : 'text-gray-400',
                  )}
                />
              </IconButton>
            )}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label
                htmlFor="titulo"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Título *
              </label>
              <Input id="titulo" type="text" {...register('titulo')} />
              {errors.titulo && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.titulo.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="descricao"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Descrição *
              </label>
              <Textarea id="descricao" rows={4} {...register('descricao')} />
              {errors.descricao && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.descricao.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prioridade"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Prioridade
                </label>
                <Select id="prioridade" {...register('prioridade')}>
                  <option value="Baixa">Baixa</option>
                  <option value="Media">Média</option>
                  <option value="Alta">Alta</option>
                </Select>
              </div>

              <div>
                <label
                  htmlFor="status"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Status
                </label>
                <Select
                  id="status"
                  {...register('status')}
                  disabled={task?.status === 'Concluida'}
                >
                  <option value="Pendente">Pendente</option>
                  <option value="EmProgresso">Em Progresso</option>
                  <option value="Concluida">Concluída</option>
                </Select>
                {task?.status === 'Concluida' && (
                  <p className="mt-1 text-xs text-gray-500">
                    Tarefas concluídas não podem ter o status alterado
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={loading}
                isLoading={loading}
                variant="primary"
                className="w-full sm:w-auto"
              >
                Salvar Alterações
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
