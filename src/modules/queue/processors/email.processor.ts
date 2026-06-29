import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { EMAIL_QUEUE } from '../queue.constants';
import { MailService } from '../../mail/mail.service';
import { TemplateService } from '../../template/template.service';
import { EmailJob } from '../../../common/interfaces/email-job.interface';
import { ConfigService } from '@nestjs/config';

@Processor(EMAIL_QUEUE, { concurrency: 5 })
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  constructor(
    private readonly mailService: MailService,
    private readonly templateService: TemplateService,
    private readonly configService: ConfigService,
  ) {
    super();
  }

  async process(job: Job<EmailJob>): Promise<void> {
    const { jobId, theme, to, cc, bcc, subject, payload, priority } = job.data;
    this.logger.log(`Processing email | jobId=${jobId} | theme=${theme}`);

    const compiled = this.templateService.compile(theme, {
      ...payload,
      companyName: payload.companyName || this.configService.get('smtp.fromName'),
      unsubscribeUrl: payload.unsubscribeUrl || '#',
      privacyUrl: payload.privacyUrl || '#',
    }, subject);

    await this.mailService.sendMail({
      to: Array.isArray(to) ? to : [to],
      cc,
      bcc,
      subject: compiled.subject,
      html: compiled.html,
      text: compiled.text,
    });

    this.logger.log(`Email sent | jobId=${jobId} | theme=${theme}`);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<EmailJob>) {
    this.logger.log(`Job completed | jobId=${job.data.jobId}`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<EmailJob>, error: Error) {
    this.logger.error(`Job failed | jobId=${job.data.jobId} | error=${error.message}`);
  }

  @OnWorkerEvent('stalled')
  onStalled(jobId: string) {
    this.logger.warn(`Job stalled | jobId=${jobId}`);
  }
}

