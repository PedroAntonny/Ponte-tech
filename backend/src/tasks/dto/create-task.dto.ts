import { IsNotEmpty, IsString, MinLength, MaxLength, IsEnum, IsOptional } from 'class-validator';
import { Status, Prioridade } from '@prisma/client';

export class CreateTaskDto {
  @IsNotEmpty({ message: 'Título é obrigatório' })
  @IsString({ message: 'Título deve ser uma string' })
  @MinLength(3, { message: 'Título deve ter no mínimo 3 caracteres' })
  @MaxLength(100, { message: 'Título deve ter no máximo 100 caracteres' })
  titulo: string;

  @IsNotEmpty({ message: 'Descrição é obrigatória' })
  @IsString({ message: 'Descrição deve ser uma string' })
  @MinLength(10, { message: 'Descrição deve ter no mínimo 10 caracteres' })
  @MaxLength(500, { message: 'Descrição deve ter no máximo 500 caracteres' })
  descricao: string;

  @IsOptional()
  @IsEnum(Status, {
    message: 'Status deve ser Pendente, EmProgresso ou Concluida',
  })
  status?: Status;

  @IsOptional()
  @IsEnum(Prioridade, { message: 'Prioridade deve ser Baixa, Media ou Alta' })
  prioridade?: Prioridade;
}
