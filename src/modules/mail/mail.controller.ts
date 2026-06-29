import { Controller, Post, Body, UseGuards, Request, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { QueueService } from '../queue/queue.service';
import { SendEmailDto } from './dto/send-email.dto';
import { SendBulkEmailDto } from './dto/send-bulk-email.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EmailTheme } from '../../common/enums/email-theme.enum';

@ApiTags('emails')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('emails')
export class MailController {
  constructor(private readonly queueService: QueueService) {}

  @Post('send')
  @ApiOperation({
    summary: 'Enviar email por tema',
    description: 'Adiciona um email à fila BullMQ com o tema e payload especificados. O worker processa e envia via SMTP.',
  })
  @ApiResponse({ status: 201, description: 'Email adicionado à fila', schema: { example: { jobId: 'uuid', message: 'Email adicionado à fila com sucesso' } } })
  @ApiBody({ type: SendEmailDto })
  send(@Body() dto: SendEmailDto, @Request() req) {
    return this.queueService.enqueueEmail(dto, req.user?.id);
  }

  @Post('send/bulk')
  @ApiOperation({
    summary: 'Enviar múltiplos emails em lote (máx. 100)',
    description: 'Cada email pode ter tema e destinatário diferente. Todos são enfileirados de forma assíncrona.',
  })
  @ApiBody({ type: SendBulkEmailDto })
  sendBulk(@Body() dto: SendBulkEmailDto, @Request() req) {
    return this.queueService.enqueueBulk(dto.emails, req.user?.id);
  }

  @Get('themes')
  @ApiOperation({ summary: 'Alias para GET /templates — lista os temas disponíveis' })
  listThemes() {
    return { redirect: 'Use GET /api/v1/templates para listar temas' };
  }
}
