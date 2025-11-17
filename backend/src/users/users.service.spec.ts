import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConflictException } from '@nestjs/common';

describe('UsersService', () => {
  let service: UsersService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    usuario: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('deve criar um novo usuário com sucesso', async () => {
      const userData = {
        nome: 'João Silva',
        email: 'joao@teste.com',
        senha: 'Senha@123',
      };

      const mockUser = {
        id: 1,
        nome: 'João Silva',
        email: 'joao@teste.com',
        created_at: new Date(),
      };

      mockPrismaService.usuario.findUnique.mockResolvedValue(null);
      mockPrismaService.usuario.create.mockResolvedValue(mockUser);

      const result = await service.create(userData);

      expect(result).toEqual(mockUser);
      expect(prismaService.usuario.findUnique).toHaveBeenCalledWith({
        where: { email: userData.email },
      });
    });

    it('deve lançar ConflictException se email já existir', async () => {
      const userData = {
        nome: 'João Silva',
        email: 'joao@teste.com',
        senha: 'Senha@123',
      };

      mockPrismaService.usuario.findUnique.mockResolvedValue({
        id: 1,
        email: 'joao@teste.com',
      });

      await expect(service.create(userData)).rejects.toThrow(ConflictException);
    });
  });

  describe('findByEmail', () => {
    it('deve encontrar um usuário por email', async () => {
      const email = 'joao@teste.com';
      const mockUser = {
        id: 1,
        nome: 'João Silva',
        email,
        senha: 'hashed-password',
        created_at: new Date(),
      };

      mockPrismaService.usuario.findUnique.mockResolvedValue(mockUser);

      const result = await service.findByEmail(email);

      expect(result).toEqual(mockUser);
      expect(prismaService.usuario.findUnique).toHaveBeenCalledWith({
        where: { email },
      });
    });
  });

  describe('findById', () => {
    it('deve encontrar um usuário por ID', async () => {
      const userId = 1;
      const mockUser = {
        id: userId,
        nome: 'João Silva',
        email: 'joao@teste.com',
        created_at: new Date(),
      };

      mockPrismaService.usuario.findUnique.mockResolvedValue(mockUser);

      const result = await service.findById(userId);

      expect(result).toEqual(mockUser);
      expect(prismaService.usuario.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        select: {
          id: true,
          nome: true,
          email: true,
          created_at: true,
        },
      });
    });
  });
});
