'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/api'
import { Task, TasksResponse, DashboardData, Status, Prioridade } from '@/types'
import Navbar from '@/components/Navbar'
import TaskCard from '@/components/TaskCard'
import StatsCard from '@/components/StatsCard'
import Button from '@/components/Button'
import Select from '@/components/Select'
import { toast } from 'sonner'
import {
  Plus,
  Filter,
  CheckCircle,
  Clock,
  AlertCircle,
  ListTodo,
  Star,
  Trash2,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const { isAuthenticated, loading: authLoading } = useAuth()
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const isFirstLoadRef = useRef(true)

  const [statusFilter, setStatusFilter] = useState<Status | ''>('')
  const [prioridadeFilter, setPrioridadeFilter] = useState<Prioridade | ''>('')
  const [favoritaFilter, setFavoritaFilter] = useState<boolean | undefined>(
    undefined,
  )
  const [page, setPage] = useState(1)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, authLoading, router])

  const fetchDashboard = useCallback(async () => {
    try {
      const response = await api.get<DashboardData>('/dashboard')
      setDashboard(response)
    } catch (error) {
      console.error('Erro ao buscar dashboard:', error)
      toast.error('Erro ao carregar dados do dashboard')
    }
  }, [])

  const fetchTasks = useCallback(
    async (options?: { forceFullLoading?: boolean }) => {
      const shouldShowFullLoading =
        options?.forceFullLoading ?? isFirstLoadRef.current

      try {
        if (shouldShowFullLoading) {
          setLoading(true)
        } else {
          setIsRefreshing(true)
        }

        const params: Record<string, string | number | boolean> = {
          page,
          limit: 9,
        }
        if (statusFilter) params.status = statusFilter
        if (prioridadeFilter) params.prioridade = prioridadeFilter
        if (favoritaFilter !== undefined) params.favorita = favoritaFilter

        const response = await api.get<TasksResponse>('/tasks', { params })
        setTasks(response.data)
        setTotalPages(response.meta.totalPages)
      } catch (error) {
        console.error('Erro ao buscar tarefas:', error)
        toast.error('Erro ao buscar tarefas')
      } finally {
        if (shouldShowFullLoading) {
          setLoading(false)
          isFirstLoadRef.current = false
        } else {
          setIsRefreshing(false)
        }
      }
    },
    [statusFilter, prioridadeFilter, favoritaFilter, page],
  )

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboard()
      fetchTasks()
    }
  }, [isAuthenticated, fetchDashboard, fetchTasks])

  async function handleDelete(id: number) {
    try {
      await api.delete(`/tasks/${id}`)
      fetchTasks()
      fetchDashboard()
      toast.success('Tarefa deletada com sucesso')
    } catch (error) {
      toast.error('Erro ao deletar tarefa')
    } finally {
      setTaskToDelete(null)
    }
  }

  async function handleToggleFavorite(id: number) {
    try {
      setTasks((prevTasks) => {
        const updatedTasks = prevTasks.map((task) =>
          task.id === id ? { ...task, favorita: !task.favorita } : task,
        )
        return updatedTasks.sort((a, b) => {
          if (a.favorita === b.favorita) return 0
          return a.favorita ? -1 : 1
        })
      })

      if (dashboard) {
        const task = tasks.find((t) => t.id === id)
        if (task) {
          setDashboard({
            ...dashboard,
            contadores: {
              ...dashboard.contadores,
              favoritas: task.favorita
                ? dashboard.contadores.favoritas - 1
                : dashboard.contadores.favoritas + 1,
            },
          })
        }
      }

      await api.patch(`/tasks/${id}/favorite`)
      toast.success('Favoritos atualizados')
    } catch (error) {
      toast.error('Erro ao atualizar favorita')
      fetchTasks()
      fetchDashboard()
    }
  }

  function handleEdit(task: Task) {
    router.push(`/tasks/${task.id}/edit`)
  }

  function clearFilters() {
    setStatusFilter('')
    setPrioridadeFilter('')
    setFavoritaFilter(undefined)
    setPage(1)
  }

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {dashboard && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <StatsCard
              title="Total"
              value={dashboard.contadores.total}
              icon={<ListTodo className="w-6 h-6 text-white" />}
              color="bg-blue-500"
            />
            <StatsCard
              title="Pendentes"
              value={dashboard.contadores.pendentes}
              icon={<Clock className="w-6 h-6 text-white" />}
              color="bg-yellow-500"
            />
            <StatsCard
              title="Em Progresso"
              value={dashboard.contadores.emProgresso}
              icon={<AlertCircle className="w-6 h-6 text-white" />}
              color="bg-blue-500"
            />
            <StatsCard
              title="Concluídas"
              value={dashboard.contadores.concluidas}
              icon={<CheckCircle className="w-6 h-6 text-white" />}
              color="bg-green-500"
            />
            <StatsCard
              title="Favoritas"
              value={dashboard.contadores.favoritas}
              icon={<Star className="w-6 h-6 text-white" />}
              color="bg-yellow-500"
            />
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-gray-900">Minhas Tarefas</h2>
          <Button
            onClick={() => router.push('/tasks/new')}
            variant="primary"
            className="flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Nova Tarefa</span>
          </Button>
        </div>

        <div className="card mb-6">
          <div className="flex items-center space-x-2 mb-4">
            <Filter className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-900">Filtros</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as Status | '')}
              >
                <option value="">Todos</option>
                <option value="Pendente">Pendente</option>
                <option value="EmProgresso">Em Progresso</option>
                <option value="Concluida">Concluída</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prioridade
              </label>
              <Select
                value={prioridadeFilter}
                onChange={(e) =>
                  setPrioridadeFilter(e.target.value as Prioridade | '')
                }
              >
                <option value="">Todas</option>
                <option value="Baixa">Baixa</option>
                <option value="Media">Média</option>
                <option value="Alta">Alta</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Favoritas
              </label>
              <Select
                value={
                  favoritaFilter === undefined ? '' : String(favoritaFilter)
                }
                onChange={(e) =>
                  setFavoritaFilter(
                    e.target.value === ''
                      ? undefined
                      : e.target.value === 'true',
                  )
                }
              >
                <option value="">Todas</option>
                <option value="true">Sim</option>
                <option value="false">Não</option>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={clearFilters} variant="primary" fullWidth>
                Limpar Filtros
              </Button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-600">Nenhuma tarefa encontrada</p>
          </div>
        ) : (
          <>
            {isRefreshing && (
              <div className="flex justify-center items-center mb-4">
                <div className="h-1 w-24 rounded-full bg-blue-500 animate-pulse"></div>
              </div>
            )}
            <div
              className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 transition-opacity duration-300 ${
                isRefreshing ? 'opacity-60' : 'opacity-100'
              }`}
            >
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={(id) => {
                    const selectedTask = tasks.find((t) => t.id === id)
                    if (selectedTask) {
                      setTaskToDelete(selectedTask)
                    }
                  }}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <Button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  variant="primary"
                  aria-label="Página anterior"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <span className="text-gray-600">
                  Página {page} de {totalPages}
                </span>
                <Button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  variant="primary"
                  aria-label="Próxima página"
                >
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      {taskToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 md:p-7">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Excluir tarefa?
                </h3>
                <p className="text-sm text-gray-500">
                  Essa ação não pode ser desfeita. Tem certeza que deseja
                  excluir a tarefa {taskToDelete.titulo}?
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
              <Button
                variant="secondary"
                onClick={() => setTaskToDelete(null)}
                className="w-full sm:w-auto"
              >
                Cancelar
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDelete(taskToDelete.id)}
                className="w-full sm:w-auto"
              >
                Excluir
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
