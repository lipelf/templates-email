import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue, Job } from 'bullmq';
import { v4 as uuidv4 } from 'uuid';
import { EMAIL_QUEUE } from './queue.constants';
import { EmailJob } from '../../common/interfaces/email-job.interface';
import { EmailTheme } from '../../common/enums/email-theme.enum';
import { EmailPriority } from '../../common/enums/email-priority.enum';
import { SendEmailDto } from '../mail/dto/send-email.dto';

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(@InjectQueue(EMAIL_QUEUE) private readonly emailQueue: Queue) {}

  async enqueueEmail(dto: SendEmailDto, userId?: string): Promise<{ jobId: string; message: string }> {
    const jobId = uuidv4();
    const delay = dto.scheduledAt ? new Date(dto.scheduledAt).getTime() - Date.now() : 0;

    const jobData: EmailJob = {
      jobId,
      theme: dto.theme,
      to: dto.to,
      cc: dto.cc,
      bcc: dto.bcc,
      subject: dto.subject,
      priority: dto.priority ?? EmailPriority.NORMAL,
      payload: dto.payload,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
      userId,
      metadata: dto.metadata,
    };

    await this.emailQueue.add(`send:${dto.theme}`, jobData, {
      jobId,
      priority: dto.priority ?? EmailPriority.NORMAL,
      delay: delay > 0 ? delay : undefined,
    });

    this.logger.log(`Email enqueued | jobId=${jobId} | theme=${dto.theme}`);
    return { jobId, message: 'Email adicionado Ã  fila com sucesso' };
  }

  async enqueueBulk(emails: SendEmailDto[], userId?: string): Promise<{ jobIds: string[]; total: number }> {
    const results: string[] = [];

    for (const dto of emails) {
      const { jobId } = await this.enqueueEmail(dto, userId);
      results.push(jobId);
    }

    return { jobIds: results, total: results.length };
  }

  async getJobStatus(jobId: string): Promise<Record<string, any>> {
    const job: Job | undefined = await this.emailQueue.getJob(jobId);
    if (!job) {
      return { jobId, status: 'not_found' };
    }

    const state = await job.getState();
    return {
      jobId,
      status: state,
      theme: (job.data as EmailJob).theme,
      attempts: job.attemptsMade,
      createdAt: new Date(job.timestamp).toISOString(),
      processedAt: job.processedOn ? new Date(job.processedOn).toISOString() : null,
      finishedAt: job.finishedOn ? new Date(job.finishedOn).toISOString() : null,
      failedReason: job.failedReason || null,
    };
  }

  async cancelJob(jobId: string): Promise<{ message: string }> {
    const job: Job | undefined = await this.emailQueue.getJob(jobId);
    if (!job) {
      return { message: 'Job nÃ£o encontrado' };
    }
    await job.remove();
    return { message: `Job ${jobId} cancelado com sucesso` };
  }

  async getQueueStats() {
    const [waiting, active, completed, failed, delayed, paused] = await Promise.all([
      this.emailQueue.getWaitingCount(),
      this.emailQueue.getActiveCount(),
      this.emailQueue.getCompletedCount(),
      this.emailQueue.getFailedCount(),
      this.emailQueue.getDelayedCount(),
      this.emailQueue.getJobCounts().then(c => c.paused ?? 0),
    ]);

    return { waiting, active, completed, failed, delayed, paused };
  }

  async retryFailed(): Promise<{ retried: number }> {
    const failedJobs = await this.emailQueue.getFailed();
    await Promise.all(failedJobs.map((job) => job.retry()));
    return { retried: failedJobs.length };
  }

  async pauseQueue(): Promise<{ message: string }> {
    await this.emailQueue.pause();
    return { message: 'Fila pausada' };
  }

  async resumeQueue(): Promise<{ message: string }> {
    await this.emailQueue.resume();
    return { message: 'Fila retomada' };
  }
}


