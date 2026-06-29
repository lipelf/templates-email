import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import * as Handlebars from 'handlebars';
import { EmailTheme } from '../../common/enums/email-theme.enum';
import { emailTemplates } from './definitions/templates.definition';

export interface CompiledEmail {
  subject: string;
  html: string;
  text: string;
}

@Injectable()
export class TemplateService {
  private readonly compiledCache = new Map<string, HandlebarsTemplateDelegate>();

  constructor() {
    this.registerHelpers();
  }

  compile(theme: EmailTheme, payload: Record<string, any>, subjectOverride?: string): CompiledEmail {
    const definition = emailTemplates[theme];
    if (!definition) {
      throw new NotFoundException(`Template não encontrado para o tema: ${theme}`);
    }

    const missing = definition.requiredFields.filter(
      (f) => payload[f] === undefined || payload[f] === null || payload[f] === '',
    );
    if (missing.length > 0) {
      throw new BadRequestException(
        `Payload incompleto para o tema "${theme}". Campos obrigatórios ausentes: ${missing.join(', ')}`,
      );
    }

    const subject = subjectOverride || this.render(definition.subject, payload);
    const html = this.render(definition.html, payload);
    const text = this.render(definition.text, payload);

    return { subject, html, text };
  }

  listThemes() {
    return Object.entries(emailTemplates).map(([key, def]) => ({
      theme: key,
      name: def.name,
      description: def.description,
      requiredPayloadFields: def.requiredFields,
    }));
  }

  private render(template: string, data: Record<string, any>): string {
    const cacheKey = this.hashTemplate(template);
    let compiled = this.compiledCache.get(cacheKey);
    if (!compiled) {
      compiled = Handlebars.compile(template, { noEscape: false });
      this.compiledCache.set(cacheKey, compiled);
    }
    return compiled({ ...data, year: new Date().getFullYear() });
  }

  private hashTemplate(template: string): string {
    let hash = 0;
    for (let i = 0; i < template.length; i++) {
      hash = (hash << 5) - hash + template.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString();
  }

  private registerHelpers() {
    Handlebars.registerHelper('formatDate', (date: string) => {
      return new Date(date).toLocaleDateString('pt-BR', {
        day: '2-digit', month: 'long', year: 'numeric',
      });
    });

    Handlebars.registerHelper('formatCurrency', (value: number) => {
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    });

    Handlebars.registerHelper('uppercase', (str: string) => str?.toUpperCase());

    Handlebars.registerHelper('truncate', (str: string, len: number) => {
      return str && str.length > len ? str.substring(0, len) + '...' : str;
    });
  }
}
