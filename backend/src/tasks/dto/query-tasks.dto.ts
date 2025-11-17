import {
  IsOptional,
  IsEnum,
  IsInt,
  Min,
  IsIn,
  IsBoolean,
} from 'class-validator'
import { Type } from 'class-transformer'
import { Status, Prioridade } from '@prisma/client'

export class QueryTasksDto {
  @IsOptional()
  @IsEnum(Status)
  status?: Status

  @IsOptional()
  @IsEnum(Prioridade)
  prioridade?: Prioridade

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  favorita?: boolean

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 9

  @IsOptional()
  @IsIn(['created_at', 'updated_at', 'titulo', 'prioridade', 'status'])
  sortBy?: string = 'created_at'

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc' = 'desc'
}
