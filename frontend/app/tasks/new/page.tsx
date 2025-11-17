'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { taskSchema, TaskInput } from '@/lib/validations'
import api from '@/lib/api'
import Navbar from '@/components/Navbar'
import Button from '@/components/Button'
import Input from '@/components/Input'
import Textarea from '@/components/Textarea'
import Select from '@/components/Select'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

export default function NewTaskPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskInput>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      status: 'Pendente',
      prioridade: 'Media',
    },
  })

  async function onSubmit(data: TaskInput) {
    try {
      setError('')
      setLoading(true)
      await api.post('/tasks', data)
      toast.success('Tarefa criada com sucesso!')
      router.push('/dashboard')
    } catch (err: any) {
      const message =
        err.response?.data?.message || err.message || 'Erro ao criar tarefa'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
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
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Nova Tarefa</h1>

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
              <Input
                id="titulo"
                type="text"
                {...register('titulo')}
                placeholder="Ex: Implementar login"
              />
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
              <Textarea
                id="descricao"
                rows={4}
                {...register('descricao')}
                placeholder="Descreva os detalhes da tarefa..."
              />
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
                <Select id="status" {...register('status')}>
                  <option value="Pendente">Pendente</option>
                  <option value="EmProgresso">Em Progresso</option>
                  <option value="Concluida">Concluída</option>
                </Select>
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
                Criar Tarefa
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
