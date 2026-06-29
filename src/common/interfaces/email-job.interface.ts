import { EmailTheme } from '../enums/email-theme.enum';
import { EmailPriority } from '../enums/email-priority.enum';

export interface EmailRecipient {
  name?: string;
  email: string;
}

export interface EmailAttachment {
  filename: string;
  content?: Buffer | string;
  path?: string;
  contentType?: string;
}

export interface EmailJob {
  jobId: string;
  theme: EmailTheme;
  to: EmailRecipient | EmailRecipient[];
  cc?: EmailRecipient[];
  bcc?: EmailRecipient[];
  subject?: string;
  priority: EmailPriority;
  payload: Record<string, any>;
  attachments?: EmailAttachment[];
  scheduledAt?: Date;
  userId?: string;
  metadata?: Record<string, any>;
}
