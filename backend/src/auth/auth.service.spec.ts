import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUsersService = {
    create: jest.fn(),
    findByEmail: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('deve registrar um novo usuário com sucesso', async () => {
      const registerDto = {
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

      mockUsersService.create.mockResolvedValue(mockUser);
      mockJwtService.sign.mockReturnValue('mock-jwt-token');

      const result = await service.register(registerDto);

      expect(result).toEqual({
        user: mockUser,
        access_token: 'mock-jwt-token',
      });
      expect(usersService.create).toHaveBeenCalledWith(registerDto);
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: mockUser.id,
        email: mockUser.email,
      });
    });
  });

  describe('login', () => {
    it('deve fazer login com credenciais válidas', async () => {
      const loginDto = {
        email: 'joao@teste.com',
        senha: 'Senha@123',
      };

      const mockUser = {
        id: 1,
        nome: 'João Silva',
        email: 'joao@teste.com',
        senha: await bcrypt.hash('Senha@123', 10),
        created_at: new Date(),
      };

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockJwtService.sign.mockReturnValue('mock-jwt-token');

      const result = await service.login(loginDto);

      expect(result).toHaveProperty('access_token', 'mock-jwt-token');
      expect(result.user).toEqual({
        id: mockUser.id,
        nome: mockUser.nome,
        email: mockUser.email,
        created_at: mockUser.created_at,
      });
    });

    it('deve lançar UnauthorizedException se usuário não existir', async () => {
      const loginDto = {
        email: 'invalido@teste.com',
        senha: 'Senha@123',
      };

      mockUsersService.findByEmail.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('deve lançar UnauthorizedException se senha estiver incorreta', async () => {
      const loginDto = {
        email: 'joao@teste.com',
        senha: 'SenhaErrada@123',
      };

      const mockUser = {
        id: 1,
        nome: 'João Silva',
        email: 'joao@teste.com',
        senha: await bcrypt.hash('Senha@123', 10),
        created_at: new Date(),
      };

      mockUsersService.findByEmail.mockResolvedValue(mockUser);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });
});
