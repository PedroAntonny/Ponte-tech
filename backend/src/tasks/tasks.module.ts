import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { DashboardController } from './dashboard.controller';

@Module({
  controllers: [TasksController, DashboardController],
  providers: [TasksService],
})
export class TasksModule {}
