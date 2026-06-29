import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EMAIL_QUEUE } from './queue.constants';
import { QueueService } from './queue.service';
import { QueueController } from './queue.controller';
import { EmailProcessor } from './processors/email.processor';
import { MailModule } from '../mail/mail.module';
import { MailController } from '../mail/mail.controller';
import { TemplateModule } from '../template/template.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('redis.host', 'localhost'),
          port: config.get<number>('redis.port', 6379),
          password: config.get<string>('redis.password') || undefined,
          db: config.get<number>('redis.db', 0),
        },
        defaultJobOptions: {
          attempts: config.get<number>('QUEUE_ATTEMPTS', 3),
          backoff: {
            type: 'exponential',
            delay: config.get<number>('QUEUE_BACKOFF_DELAY', 5000),
          },
          removeOnComplete: { count: 100 },
          removeOnFail: { count: 50 },
        },
      }),
    }),
    BullModule.registerQueue({ name: EMAIL_QUEUE }),
    MailModule,
    TemplateModule,
  ],
  providers: [QueueService, EmailProcessor],
  controllers: [QueueController, MailController],
  exports: [QueueService],
})
export class QueueModule {}

