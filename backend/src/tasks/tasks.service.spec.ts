import { Test, TestingModule } from '@nestjs/testing'
import { TasksService } from './tasks.service'
import { PrismaService } from '../prisma/prisma.service'
import {
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common'
import { Status, Prioridade } from '@prisma/client'

describe('TasksService', () => {
  let service: TasksService
  let prismaService: PrismaService

  const mockPrismaService = {
    tarefa: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile()

    service = module.get<TasksService>(TasksService)
    prismaService = module.get<PrismaService>(PrismaService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('deve estar definido', () => {
    expect(service).toBeDefined()
  })

  describe('create', () => {
    it('deve criar uma nova tarefa com sucesso', async () => {
      const createTaskDto = {
        titulo: 'Nova Tarefa',
        descricao: 'Descrição da nova tarefa para teste',
        status: Status.Pendente,
        prioridade: Prioridade.Media,
      }

      const userId = 1
      const mockTarefa = {
        id: 1,
        ...createTaskDto,
        favorita: false,
        criador_id: userId,
        created_at: new Date(),
        updated_at: new Date(),
        criador: {
          id: userId,
          nome: 'João Silva',
          email: 'joao@teste.com',
        },
      }

      mockPrismaService.tarefa.create.mockResolvedValue(mockTarefa)

      const result = await service.create(createTaskDto, userId)

      expect(result).toEqual(mockTarefa)
      expect(prismaService.tarefa.create).toHaveBeenCalled()
    })
  })

  describe('findAll', () => {
    it('deve listar tarefas com paginação', async () => {
      const userId = 1
      const queryDto = {
        page: 1,
        limit: 9,
        sortBy: 'created_at',
        order: 'desc' as const,
      }

      const mockTarefas = [
        {
          id: 1,
          titulo: 'Tarefa 1',
          descricao: 'Descrição da tarefa 1',
          status: Status.Pendente,
          prioridade: Prioridade.Alta,
          favorita: false,
          criador_id: userId,
          created_at: new Date(),
          updated_at: new Date(),
          criador: {
            id: userId,
            nome: 'João Silva',
            email: 'joao@teste.com',
          },
        },
      ]

      mockPrismaService.tarefa.findMany.mockResolvedValue(mockTarefas)
      mockPrismaService.tarefa.count.mockResolvedValue(1)

      const result = await service.findAll(queryDto, userId)

      expect(result.data).toEqual(mockTarefas)
      expect(result.meta).toEqual({
        total: 1,
        page: 1,
        limit: 9,
        totalPages: 1,
      })
    })
  })

  describe('findOne', () => {
    it('deve encontrar uma tarefa por ID', async () => {
      const tarefaId = 1
      const userId = 1
      const mockTarefa = {
        id: tarefaId,
        titulo: 'Tarefa 1',
        descricao: 'Descrição da tarefa 1',
        status: Status.Pendente,
        prioridade: Prioridade.Alta,
        favorita: false,
        criador_id: userId,
        created_at: new Date(),
        updated_at: new Date(),
        criador: {
          id: userId,
          nome: 'João Silva',
          email: 'joao@teste.com',
        },
      }

      mockPrismaService.tarefa.findUnique.mockResolvedValue(mockTarefa)

      const result = await service.findOne(tarefaId, userId)

      expect(result).toEqual(mockTarefa)
    })

    it('deve lançar NotFoundException se tarefa não existir', async () => {
      mockPrismaService.tarefa.findUnique.mockResolvedValue(null)

      await expect(service.findOne(999, 1)).rejects.toThrow(NotFoundException)
    })

    it('deve lançar ForbiddenException se usuário não for o criador', async () => {
      const mockTarefa = {
        id: 1,
        criador_id: 2,
      }

      mockPrismaService.tarefa.findUnique.mockResolvedValue(mockTarefa)

      await expect(service.findOne(1, 1)).rejects.toThrow(ForbiddenException)
    })
  })

  describe('update', () => {
    it('deve atualizar uma tarefa com sucesso', async () => {
      const tarefaId = 1
      const userId = 1
      const updateDto = {
        titulo: 'Tarefa Atualizada',
      }

      const mockTarefa = {
        id: tarefaId,
        titulo: 'Tarefa Antiga',
        descricao: 'Descrição da tarefa',
        status: Status.Pendente,
        prioridade: Prioridade.Media,
        favorita: false,
        criador_id: userId,
        created_at: new Date(),
        updated_at: new Date(),
        criador: {
          id: userId,
          nome: 'João Silva',
          email: 'joao@teste.com',
        },
      }

      const mockTarefaAtualizada = {
        ...mockTarefa,
        titulo: 'Tarefa Atualizada',
      }

      mockPrismaService.tarefa.findUnique.mockResolvedValue(mockTarefa)
      mockPrismaService.tarefa.update.mockResolvedValue(mockTarefaAtualizada)

      const result = await service.update(tarefaId, updateDto, userId)

      expect(result.titulo).toBe('Tarefa Atualizada')
    })

    it('deve lançar BadRequestException ao tentar alterar tarefa concluída', async () => {
      const tarefaId = 1
      const userId = 1
      const updateDto = {
        status: Status.Pendente,
      }

      const mockTarefa = {
        id: tarefaId,
        status: Status.Concluida,
        criador_id: userId,
      }

      mockPrismaService.tarefa.findUnique.mockResolvedValue(mockTarefa)

      await expect(service.update(tarefaId, updateDto, userId)).rejects.toThrow(
        BadRequestException,
      )
    })
  })

  describe('toggleFavorite', () => {
    it('deve marcar tarefa como favorita', async () => {
      const tarefaId = 1
      const userId = 1

      const mockTarefa = {
        id: tarefaId,
        favorita: false,
        criador_id: userId,
      }

      const mockTarefaAtualizada = {
        ...mockTarefa,
        favorita: true,
      }

      mockPrismaService.tarefa.findUnique.mockResolvedValue(mockTarefa)
      mockPrismaService.tarefa.update.mockResolvedValue(mockTarefaAtualizada)

      const result = await service.toggleFavorite(tarefaId, userId)

      expect(result.favorita).toBe(true)
    })
  })

  describe('remove', () => {
    it('deve deletar uma tarefa com sucesso', async () => {
      const tarefaId = 1
      const userId = 1

      const mockTarefa = {
        id: tarefaId,
        criador_id: userId,
      }

      mockPrismaService.tarefa.findUnique.mockResolvedValue(mockTarefa)
      mockPrismaService.tarefa.delete.mockResolvedValue(mockTarefa)

      const result = await service.remove(tarefaId, userId)

      expect(result).toEqual({ message: 'Tarefa deletada com sucesso' })
    })
  })

  describe('getDashboard', () => {
    it('deve retornar estatísticas do dashboard', async () => {
      const userId = 1

      mockPrismaService.tarefa.count
        .mockResolvedValueOnce(3)
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(2)

      mockPrismaService.tarefa.findMany.mockResolvedValue([])

      const result = await service.getDashboard(userId)

      expect(result.contadores).toEqual({
        pendentes: 3,
        emProgresso: 2,
        concluidas: 5,
        total: 10,
        favoritas: 2,
      })
    })
  })
})
