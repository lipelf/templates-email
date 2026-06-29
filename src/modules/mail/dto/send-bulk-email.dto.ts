import { IsArray, ValidateNested, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { SendEmailDto } from './send-email.dto';

export class SendBulkEmailDto {
  @ApiProperty({ type: [SendEmailDto], description: 'Lista de emails a enviar (máx. 100 por lote)' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => SendEmailDto)
  emails: SendEmailDto[];
}
