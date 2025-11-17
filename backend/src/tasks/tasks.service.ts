import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateTaskDto } from './dto/create-task.dto'
import { UpdateTaskDto } from './dto/update-task.dto'
import { QueryTasksDto } from './dto/query-tasks.dto'
import { Prisma, Status, Prioridade } from '@prisma/client'

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(createTaskDto: CreateTaskDto, userId: number) {
    const tarefa = await this.prisma.tarefa.create({
      data: {
        titulo: createTaskDto.titulo,
        descricao: createTaskDto.descricao,
        status: createTaskDto.status || Status.Pendente,
        prioridade: createTaskDto.prioridade || Prioridade.Media,
        criador_id: userId,
      },
      include: {
        criador: {
          select: {
            id: true,
            nome: true,
            email: true,
          },
        },
      },
    })

    return tarefa
  }

  async findAll(queryDto: QueryTasksDto, userId: number) {
    const {
      status,
      prioridade,
      favorita,
      page = 1,
      limit = 9,
      sortBy = 'created_at',
      order = 'desc',
    } = queryDto

    const skip = (page - 1) * limit

    const where: Prisma.TarefaWhereInput = { criador_id: userId }

    if (status) {
      where.status = status
    }

    if (prioridade) {
      where.prioridade = prioridade
    }

    if (favorita !== undefined) {
      where.favorita = favorita
    }

    const [tarefas, total] = await Promise.all([
      this.prisma.tarefa.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ favorita: 'desc' }, this.buildOrderBy(sortBy, order)],
        include: {
          criador: {
            select: {
              id: true,
              nome: true,
              email: true,
            },
          },
        },
      }),
      this.prisma.tarefa.count({ where }),
    ])

    return {
      data: tarefas,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  async findOne(id: number, userId: number) {
    const tarefa = await this.prisma.tarefa.findUnique({
      where: { id },
      include: {
        criador: {
          select: {
            id: true,
            nome: true,
            email: true,
          },
        },
      },
    })

    if (!tarefa) {
      throw new NotFoundException('Tarefa não encontrada')
    }

    if (tarefa.criador_id !== userId) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar esta tarefa',
      )
    }

    return tarefa
  }

  async update(id: number, updateTaskDto: UpdateTaskDto, userId: number) {
    const tarefa = await this.findOne(id, userId)

    if (updateTaskDto.status) {
      this.validateStatusTransition(tarefa.status, updateTaskDto.status)
    }

    const tarefaAtualizada = await this.prisma.tarefa.update({
      where: { id },
      data: {
        ...(updateTaskDto.titulo && { titulo: updateTaskDto.titulo }),
        ...(updateTaskDto.descricao && { descricao: updateTaskDto.descricao }),
        ...(updateTaskDto.status && { status: updateTaskDto.status }),
        ...(updateTaskDto.prioridade && {
          prioridade: updateTaskDto.prioridade,
        }),
      },
      include: {
        criador: {
          select: {
            id: true,
            nome: true,
            email: true,
          },
        },
      },
    })

    return tarefaAtualizada
  }

  async toggleFavorite(id: number, userId: number) {
    const tarefa = await this.findOne(id, userId)

    const tarefaAtualizada = await this.prisma.tarefa.update({
      where: { id },
      data: {
        favorita: !tarefa.favorita,
      },
      include: {
        criador: {
          select: {
            id: true,
            nome: true,
            email: true,
          },
        },
      },
    })

    return tarefaAtualizada
  }

  async remove(id: number, userId: number) {
    await this.findOne(id, userId)

    await this.prisma.tarefa.delete({
      where: { id },
    })

    return { message: 'Tarefa deletada com sucesso' }
  }

  async getDashboard(userId: number) {
    const [pendentes, emProgresso, concluidas, total, favoritas] =
      await Promise.all([
        this.prisma.tarefa.count({
          where: { criador_id: userId, status: Status.Pendente },
        }),
        this.prisma.tarefa.count({
          where: { criador_id: userId, status: Status.EmProgresso },
        }),
        this.prisma.tarefa.count({
          where: { criador_id: userId, status: Status.Concluida },
        }),
        this.prisma.tarefa.count({
          where: { criador_id: userId },
        }),
        this.prisma.tarefa.count({
          where: { criador_id: userId, favorita: true },
        }),
      ])

    const tarefasRecentes = await this.prisma.tarefa.findMany({
      where: { criador_id: userId },
      take: 5,
      orderBy: { created_at: 'desc' },
      include: {
        criador: {
          select: {
            id: true,
            nome: true,
            email: true,
          },
        },
      },
    })

    return {
      contadores: {
        pendentes,
        emProgresso,
        concluidas,
        total,
        favoritas,
      },
      tarefasRecentes,
    }
  }

  private validateStatusTransition(currentStatus: Status, newStatus: Status) {
    if (currentStatus === Status.Concluida) {
      throw new BadRequestException(
        'Tarefas concluídas não podem ter o status alterado',
      )
    }

    if (currentStatus === Status.Pendente) {
      const validStatuses: Status[] = [Status.EmProgresso, Status.Concluida]
      if (!validStatuses.includes(newStatus)) {
        throw new BadRequestException('Status inválido para tarefa pendente')
      }
    }

    if (currentStatus === Status.EmProgresso) {
      if (newStatus !== Status.Concluida) {
        throw new BadRequestException(
          'Tarefas em progresso só podem ser marcadas como concluídas',
        )
      }
    }
  }

  private buildOrderBy(
    sortBy: QueryTasksDto['sortBy'],
    order: 'asc' | 'desc',
  ): Prisma.TarefaOrderByWithRelationInput {
    const sortOrder: Prisma.SortOrder = order === 'asc' ? 'asc' : 'desc'

    switch (sortBy) {
      case 'titulo':
        return { titulo: sortOrder }
      case 'prioridade':
        return { prioridade: sortOrder }
      case 'status':
        return { status: sortOrder }
      case 'updated_at':
        return { updated_at: sortOrder }
      case 'created_at':
      default:
        return { created_at: sortOrder }
    }
  }
}
