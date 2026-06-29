import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

export interface SendMailOptions {
  to: Array<{ name?: string; email: string }>;
  cc?: Array<{ name?: string; email: string }>;
  bcc?: Array<{ name?: string; email: string }>;
  subject: string;
  html: string;
  text: string;
  attachments?: Array<{
    filename: string;
    content?: Buffer | string;
    path?: string;
    contentType?: string;
  }>;
}

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('smtp.host'),
      port: this.configService.get<number>('smtp.port'),
      secure: this.configService.get<boolean>('smtp.secure'),
      auth: {
        user: this.configService.get<string>('smtp.user'),
        pass: this.configService.get<string>('smtp.pass'),
      },
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
    });

    try {
      await this.transporter.verify();
      this.logger.log('SMTP connection verified successfully');
    } catch (error) {
      this.logger.warn(`SMTP connection failed: ${error.message} — emails will be queued but may not send`);
    }
  }

  async sendMail(options: SendMailOptions): Promise<nodemailer.SentMessageInfo> {
    const fromName = this.configService.get<string>('smtp.fromName');
    const fromEmail = this.configService.get<string>('smtp.fromEmail');

    const formatAddress = (r: { name?: string; email: string }) =>
      r.name ? `"${r.name}" <${r.email}>` : r.email;

    const info = await this.transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: options.to.map(formatAddress).join(', '),
      cc: options.cc?.map(formatAddress).join(', '),
      bcc: options.bcc?.map(formatAddress).join(', '),
      subject: options.subject,
      html: options.html,
      text: options.text,
      attachments: options.attachments,
    });

    this.logger.log(`Email sent | messageId=${info.messageId} | to=${options.to.map(r => r.email).join(',')}`);
    return info;
  }
}
