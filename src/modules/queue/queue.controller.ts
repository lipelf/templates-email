import { Controller, Get, Post, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam } from '@nestjs/swagger';
import { QueueService } from './queue.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('queue')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('queue')
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Estatísticas gerais da fila de emails' })
  stats() {
    return this.queueService.getQueueStats();
  }

  @Get('jobs/:jobId')
  @ApiOperation({ summary: 'Status de um job específico' })
  @ApiParam({ name: 'jobId', description: 'UUID do job retornado no envio' })
  jobStatus(@Param('jobId') jobId: string) {
    return this.queueService.getJobStatus(jobId);
  }

  @Delete('jobs/:jobId')
  @ApiOperation({ summary: 'Cancelar job pendente ou agendado' })
  cancelJob(@Param('jobId') jobId: string) {
    return this.queueService.cancelJob(jobId);
  }

  @Post('retry-failed')
  @ApiOperation({ summary: 'Reprocessar todos os jobs que falharam' })
  retryFailed() {
    return this.queueService.retryFailed();
  }

  @Post('pause')
  @ApiOperation({ summary: 'Pausar processamento da fila' })
  pause() {
    return this.queueService.pauseQueue();
  }

  @Post('resume')
  @ApiOperation({ summary: 'Retomar processamento da fila' })
  resume() {
    return this.queueService.resumeQueue();
  }
}
