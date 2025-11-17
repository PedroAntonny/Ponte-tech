import { Controller, Get, UseGuards } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  getDashboard(@CurrentUser() user: any) {
    return this.tasksService.getDashboard(user.userId);
  }
}
