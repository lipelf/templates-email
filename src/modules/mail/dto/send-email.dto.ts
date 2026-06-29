import {
  IsEmail, IsEnum, IsString, IsOptional, IsArray,
  IsObject, IsNumber, IsDateString, ValidateNested, IsNotEmpty,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmailTheme } from '../../../common/enums/email-theme.enum';
import { EmailPriority } from '../../../common/enums/email-priority.enum';

export class RecipientDto {
  @ApiPropertyOptional({ example: 'João Silva' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'joao@exemplo.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class SendEmailDto {
  @ApiProperty({ enum: EmailTheme, example: EmailTheme.WELCOME })
  @IsEnum(EmailTheme)
  theme: EmailTheme;

  @ApiProperty({ type: RecipientDto, description: 'Destinatário(s)' })
  @ValidateNested({ each: true })
  @Type(() => RecipientDto)
  to: RecipientDto | RecipientDto[];

  @ApiPropertyOptional({ type: [RecipientDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecipientDto)
  @IsOptional()
  cc?: RecipientDto[];

  @ApiPropertyOptional({ type: [RecipientDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecipientDto)
  @IsOptional()
  bcc?: RecipientDto[];

  @ApiPropertyOptional({ example: 'Assunto personalizado' })
  @IsString()
  @IsOptional()
  subject?: string;

  @ApiProperty({
    description: 'Dados dinâmicos que preenchem o template do tema escolhido',
    example: { userName: 'João', activationLink: 'https://exemplo.com/ativar/abc123' },
  })
  @IsObject()
  payload: Record<string, any>;

  @ApiPropertyOptional({ enum: EmailPriority, default: EmailPriority.NORMAL })
  @IsEnum(EmailPriority)
  @IsOptional()
  priority?: EmailPriority = EmailPriority.NORMAL;

  @ApiPropertyOptional({ description: 'Agendar envio para uma data futura (ISO 8601 ou DD/MM/YYYY)' })
  @Transform(({ value }) => {
    if (typeof value === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
      const [d, m, y] = value.split('/');
      return `${y}-${m}-${d}`;
    }
    return value;
  })
  @IsDateString()
  @IsOptional()
  scheduledAt?: string;

  @ApiPropertyOptional({ description: 'Metadados adicionais para rastreamento' })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
