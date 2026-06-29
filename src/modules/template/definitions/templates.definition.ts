import { EmailTheme } from '../../../common/enums/email-theme.enum';
import { baseLayout } from './base.layout';

export interface TemplateDefinition {
  name: string;
  description: string;
  requiredFields: string[];
  subject: string;
  html: string;
  text: string;
}

export const emailTemplates: Record<EmailTheme, TemplateDefinition> = {
  [EmailTheme.WELCOME]: {
    name: 'Boas-vindas',
    description: 'Enviado ao usuario apos o cadastro',
    requiredFields: ['userName', 'activationLink', 'companyName'],
    subject: 'Bem-vindo(a) a {{companyName}}, {{userName}}!',
    html: baseLayout(`
      <h2>Ola, {{userName}}!</h2>
      <p>E um prazer ter voce conosco. Sua conta foi criada com sucesso.</p>
      <p>Para comecar, ative sua conta clicando no botao abaixo:</p>
      <a class="btn" href="{{activationLink}}">Ativar minha conta</a>
      <hr class="divider"/>
      <p style="font-size:13px; color:#666;">Este link expira em <strong>24 horas</strong>. Se voce nao criou uma conta, ignore este email.</p>
    `),
    text: `Ola, {{userName}}!\n\nSua conta foi criada com sucesso.\nAtive sua conta em: {{activationLink}}\n\nEste link expira em 24 horas.\n\n{{companyName}}`,
  },

  [EmailTheme.PASSWORD_RESET]: {
    name: 'Redefinicao de senha',
    description: 'Enviado quando o usuario solicita troca de senha',
    requiredFields: ['userName', 'resetLink', 'expiresIn', 'companyName'],
    subject: '[{{companyName}}] Redefinicao de senha solicitada',
    html: baseLayout(`
      <h2>Redefinicao de senha</h2>
      <p>Ola, <strong>{{userName}}</strong>.</p>
      <p>Recebemos uma solicitacao para redefinir a senha da sua conta.</p>
      <a class="btn" href="{{resetLink}}">Redefinir senha</a>
      <div class="alert-box alert-warning">
        <strong>Atencao:</strong> Este link expira em <strong>{{expiresIn}}</strong>. Se voce nao fez esta solicitacao, sua senha continua segura apenas ignore este email.
      </div>
    `),
    text: `Ola, {{userName}}.\n\nClique no link para redefinir sua senha:\n{{resetLink}}\n\nExpira em: {{expiresIn}}\n\n{{companyName}}`,
  },

  [EmailTheme.EMAIL_VERIFICATION]: {
    name: 'Verificacao de email',
    description: 'Confirmacao de endereco de email',
    requiredFields: ['userName', 'verificationCode', 'verificationLink', 'companyName'],
    subject: '[{{companyName}}] Confirme seu endereco de email',
    html: baseLayout(`
      <h2>Confirme seu email</h2>
      <p>Olá, <strong>{{userName}}</strong>.</p>
      <p>Use o codigo abaixo ou clique no botao para verificar seu email:</p>
      <div class="otp-box">{{verificationCode}}</div>
      <a class="btn" href="{{verificationLink}}">Verificar email</a>
    `),
    text: `Olá, {{userName}}.\n\nCodigo de verificacao: {{verificationCode}}\nOu acesse: {{verificationLink}}\n\n{{companyName}}`,
  },

  [EmailTheme.ORDER_CONFIRMATION]: {
    name: 'Confirmacao de pedido',
    description: 'Enviado apos confirmacao de compra',
    requiredFields: ['userName', 'orderId', 'orderDate', 'items', 'total', 'companyName'],
    subject: '[{{companyName}}] Pedido #{{orderId}} confirmado!',
    html: baseLayout(`
      <h2>Pedido confirmado!</h2>
      <p>Ola, <strong>{{userName}}</strong>. Seu pedido foi recebido com sucesso.</p>
      <div class="alert-box alert-success"><strong>Pedido #{{orderId}}</strong> &mdash; {{formatDate orderDate}}</div>
      <table class="data">
        <thead><tr><th>Produto</th><th>Qtd.</th><th>Preco</th></tr></thead>
        <tbody>
          {{#each items}}
          <tr><td>{{this.name}}</td><td>{{this.quantity}}</td><td>{{formatCurrency this.price}}</td></tr>
          {{/each}}
        </tbody>
        <tfoot><tr class="total-row"><td colspan="2">Total</td><td>{{formatCurrency total}}</td></tr></tfoot>
      </table>
      <a class="btn" href="{{orderUrl}}">Ver pedido</a>
    `),
    text: `Pedido #{{orderId}} confirmado!\n\nOla, {{userName}}.\nTotal: R$ {{total}}\nDetalhes: {{orderUrl}}\n\n{{companyName}}`,
  },

  [EmailTheme.ORDER_SHIPPED]: {
    name: 'Pedido enviado',
    description: 'Notificacao de despacho do pedido',
    requiredFields: ['userName', 'orderId', 'trackingCode', 'trackingUrl', 'estimatedDelivery', 'companyName'],
    subject: '[{{companyName}}] Pedido #{{orderId}} foi enviado!',
    html: baseLayout(`
      <h2>Seu pedido esta a caminho!</h2>
      <p>Ola, <strong>{{userName}}</strong>.</p>
      <p>O pedido <strong>#{{orderId}}</strong> foi despachado.</p>
      <table class="data">
        <tr><td><strong>Codigo de rastreio</strong></td><td>{{trackingCode}}</td></tr>
        <tr><td><strong>Previsao de entrega</strong></td><td>{{formatDate estimatedDelivery}}</td></tr>
      </table>
      <a class="btn" href="{{trackingUrl}}">Rastrear pedido</a>
    `),
    text: `Pedido #{{orderId}} enviado!\n\nRastreio: {{trackingCode}}\nPrevisao: {{estimatedDelivery}}\nRastrear: {{trackingUrl}}\n\n{{companyName}}`,
  },

  [EmailTheme.ORDER_DELIVERED]: {
    name: 'Pedido entregue',
    description: 'Confirmacao de entrega e solicitacao de avaliacao',
    requiredFields: ['userName', 'orderId', 'reviewUrl', 'companyName'],
    subject: '[{{companyName}}] Pedido #{{orderId}} entregue! Avalie sua experiencia',
    html: baseLayout(`
      <h2>Pedido entregue!</h2>
      <p>Ola, <strong>{{userName}}</strong>. Seu pedido <strong>#{{orderId}}</strong> foi entregue.</p>
      <p>Que tal avaliar sua experiencia de compra?</p>
      <a class="btn" href="{{reviewUrl}}">Avaliar agora</a>
    `),
    text: `Pedido #{{orderId}} entregue!\n\nAvalie sua experiencia: {{reviewUrl}}\n\n{{companyName}}`,
  },

  [EmailTheme.PAYMENT_SUCCESS]: {
    name: 'Pagamento aprovado',
    description: 'Confirmacao de pagamento recebido',
    requiredFields: ['userName', 'amount', 'orderId', 'paymentMethod', 'companyName'],
    subject: '[{{companyName}}] Pagamento de {{formatCurrency amount}} aprovado',
    html: baseLayout(`
      <h2>Pagamento aprovado!</h2>
      <p>Ola, <strong>{{userName}}</strong>.</p>
      <div class="alert-box alert-success">
        Pagamento de <strong>{{formatCurrency amount}}</strong> via <strong>{{paymentMethod}}</strong> aprovado para o pedido <strong>#{{orderId}}</strong>.
      </div>
      {{#if receiptUrl}}<a class="btn" href="{{receiptUrl}}">Ver recibo</a>{{/if}}
    `),
    text: `Pagamento aprovado!\n\nValor: R$ {{amount}}\nPedido: #{{orderId}}\nForma: {{paymentMethod}}\n\n{{companyName}}`,
  },

  [EmailTheme.PAYMENT_FAILED]: {
    name: 'Pagamento recusado',
    description: 'Notificacao de falha no pagamento',
    requiredFields: ['userName', 'orderId', 'reason', 'retryUrl', 'companyName'],
    subject: '[{{companyName}}] Problema no pagamento do pedido #{{orderId}}',
    html: baseLayout(`
      <h2>Pagamento nao aprovado</h2>
      <p>Ola, <strong>{{userName}}</strong>.</p>
      <div class="alert-box alert-danger">
        Houve um problema com o pagamento do pedido <strong>#{{orderId}}</strong>.<br/>
        <strong>Motivo:</strong> {{reason}}
      </div>
      <p>Por favor, tente novamente com outro cartao ou forma de pagamento.</p>
      <a class="btn" href="{{retryUrl}}">Tentar novamente</a>
    `),
    text: `Pagamento nao aprovado.\n\nPedido: #{{orderId}}\nMotivo: {{reason}}\nTente novamente: {{retryUrl}}\n\n{{companyName}}`,
  },

  [EmailTheme.NEWSLETTER]: {
    name: 'Newsletter',
    description: 'Boletim informativo periodico',
    requiredFields: ['userName', 'title', 'content', 'companyName'],
    subject: '{{title}} - Newsletter {{companyName}}',
    html: baseLayout(`
      <h2>{{title}}</h2>
      <p>Ola, <strong>{{userName}}</strong>!</p>
      {{{content}}}
      {{#if ctaUrl}}<a class="btn" href="{{ctaUrl}}">{{ctaLabel}}</a>{{/if}}
    `),
    text: `{{title}}\n\nOla, {{userName}}!\n\n{{content}}\n\n{{companyName}}`,
  },

  [EmailTheme.PROMOTIONAL]: {
    name: 'Promocao',
    description: 'Email promocional com cupom ou oferta',
    requiredFields: ['userName', 'offerTitle', 'discountPercent', 'couponCode', 'expiresAt', 'shopUrl', 'companyName'],
    subject: '{{discountPercent}}% OFF - Oferta exclusiva para voce, {{userName}}!',
    html: baseLayout(`
      <h2 style="color:#e53935;">{{offerTitle}}</h2>
      <p>Ola, <strong>{{userName}}</strong>! Temos uma oferta especial para voce.</p>
      <div style="text-align:center; padding:24px; background:#fff8e1; border-radius:8px; margin:20px 0;">
        <p style="font-size:14px; color:#666;">Use o cupom:</p>
        <div class="otp-box" style="color:#e53935; background:#fce4ec; letter-spacing:6px;">{{couponCode}}</div>
        <p style="font-size:13px; color:#999;">Valido ate {{formatDate expiresAt}}</p>
      </div>
      <a class="btn" style="background:#e53935;" href="{{shopUrl}}">Aproveitar oferta</a>
    `),
    text: `{{offerTitle}}\n\nCupom: {{couponCode}}\nValido ate: {{expiresAt}}\nComprar: {{shopUrl}}\n\n{{companyName}}`,
  },

  [EmailTheme.ACCOUNT_SUSPENDED]: {
    name: 'Conta suspensa',
    description: 'Notificacao de suspensao de conta',
    requiredFields: ['userName', 'reason', 'supportUrl', 'companyName'],
    subject: '[{{companyName}}] Sua conta foi suspensa temporariamente',
    html: baseLayout(`
      <h2>Conta suspensa</h2>
      <p>Ola, <strong>{{userName}}</strong>.</p>
      <div class="alert-box alert-danger">
        Sua conta foi suspensa temporariamente.<br/>
        <strong>Motivo:</strong> {{reason}}
      </div>
      <p>Entre em contato com nosso suporte para resolver esta situacao.</p>
      <a class="btn" href="{{supportUrl}}">Falar com suporte</a>
    `),
    text: `Conta suspensa.\n\nMotivo: {{reason}}\nSuporte: {{supportUrl}}\n\n{{companyName}}`,
  },

  [EmailTheme.TWO_FACTOR_CODE]: {
    name: 'Codigo 2FA',
    description: 'Codigo de autenticacao em dois fatores',
    requiredFields: ['userName', 'code', 'expiresIn', 'companyName'],
    subject: '[{{companyName}}] Seu codigo de verificacao: {{code}}',
    html: baseLayout(`
      <h2>Codigo de verificacao</h2>
      <p>Ola, <strong>{{userName}}</strong>. Use o codigo abaixo para concluir o login:</p>
      <div class="otp-box">{{code}}</div>
      <div class="alert-box alert-warning">
        Este codigo expira em <strong>{{expiresIn}}</strong>. Nunca compartilhe este codigo com ninguem.
      </div>
    `),
    text: `Codigo de verificacao: {{code}}\n\nExpira em: {{expiresIn}}\nNunca compartilhe este codigo.\n\n{{companyName}}`,
  },

  [EmailTheme.INVOICE]: {
    name: 'Fatura / NF',
    description: 'Envio de fatura ou nota fiscal',
    requiredFields: ['userName', 'invoiceId', 'invoiceDate', 'dueDate', 'amount', 'items', 'companyName'],
    subject: '[{{companyName}}] Fatura #{{invoiceId}} - Vencimento {{formatDate dueDate}}',
    html: baseLayout(`
      <h2>Fatura #{{invoiceId}}</h2>
      <p>Ola, <strong>{{userName}}</strong>. Segue sua fatura referente ao periodo.</p>
      <table class="data">
        <tr><td><strong>Data emissao</strong></td><td>{{formatDate invoiceDate}}</td></tr>
        <tr><td><strong>Vencimento</strong></td><td>{{formatDate dueDate}}</td></tr>
        <tr class="total-row"><td><strong>Total</strong></td><td>{{formatCurrency amount}}</td></tr>
      </table>
      <table class="data">
        <thead><tr><th>Descricao</th><th>Valor</th></tr></thead>
        <tbody>{{#each items}}<tr><td>{{this.description}}</td><td>{{formatCurrency this.amount}}</td></tr>{{/each}}</tbody>
      </table>
      {{#if payUrl}}<a class="btn" href="{{payUrl}}">Pagar fatura</a>{{/if}}
    `),
    text: `Fatura #{{invoiceId}}\n\nVencimento: {{dueDate}}\nTotal: R$ {{amount}}\n\n{{companyName}}`,
  },

  [EmailTheme.SUPPORT_TICKET]: {
    name: 'Ticket de suporte',
    description: 'Confirmacao ou atualizacao de ticket de suporte',
    requiredFields: ['userName', 'ticketId', 'subject', 'status', 'ticketUrl', 'companyName'],
    subject: '[Suporte #{{ticketId}}] {{subject}}',
    html: baseLayout(`
      <h2>Atualizacao do ticket #{{ticketId}}</h2>
      <p>Ola, <strong>{{userName}}</strong>.</p>
      <div class="alert-box alert-success">
        <strong>Assunto:</strong> {{subject}}<br/>
        <strong>Status:</strong> {{uppercase status}}
      </div>
      {{#if message}}<p><strong>Mensagem:</strong><br/>{{message}}</p>{{/if}}
      <a class="btn" href="{{ticketUrl}}">Ver ticket</a>
    `),
    text: `Ticket #{{ticketId}}\n\nAssunto: {{subject}}\nStatus: {{status}}\nAcessar: {{ticketUrl}}\n\n{{companyName}}`,
  },

  [EmailTheme.CUSTOM]: {
    name: 'Customizado',
    description: 'Template livre - o front-end passa subject, htmlContent e textContent no payload',
    requiredFields: ['subject', 'htmlContent', 'companyName'],
    subject: '{{subject}}',
    html: baseLayout(`{{{htmlContent}}}`),
    text: `{{textContent}}`,
  },

  // ----------------------------------------------------------------
  // Novos templates
  // ----------------------------------------------------------------

  [EmailTheme.CREDENTIAL_DELIVERY]: {
    name: 'Entrega de credenciais',
    description: 'Envia login e senha inicial ao usuario recem-cadastrado pelo admin',
    requiredFields: ['userName', 'login', 'password', 'loginUrl', 'companyName'],
    subject: '[{{companyName}}] Suas credenciais de acesso',
    html: baseLayout(`
      <h2>Bem-vindo(a), {{userName}}!</h2>
      <p>Sua conta foi criada pela equipe da <strong>{{companyName}}</strong>. Use as credenciais abaixo para acessar o sistema:</p>
      <table class="data">
        <tr><td><strong>Login</strong></td><td style="font-family:monospace; font-size:15px;">{{login}}</td></tr>
        <tr><td><strong>Senha</strong></td><td style="font-family:monospace; font-size:15px; letter-spacing:2px;">{{password}}</td></tr>
      </table>
      <a class="btn" href="{{loginUrl}}">Acessar agora</a>
      <div class="alert-box alert-warning">
        <strong>Importante:</strong> Recomendamos que voce altere sua senha no primeiro acesso. Nunca compartilhe suas credenciais com ninguem.
      </div>
    `),
    text: `Suas credenciais de acesso - {{companyName}}\n\nLogin: {{login}}\nSenha: {{password}}\n\nAcesse em: {{loginUrl}}\n\nAlte sua senha no primeiro acesso.\n\n{{companyName}}`,
  },

  [EmailTheme.SEND_CODE]: {
    name: 'Envio de codigo / OTP',
    description: 'Codigo de uso unico para validar acoes sensiveis (login, transacao, confirmacao)',
    requiredFields: ['userName', 'code', 'purpose', 'expiresIn', 'companyName'],
    subject: '[{{companyName}}] Seu codigo: {{code}}',
    html: baseLayout(`
      <h2>Seu codigo de verificacao</h2>
      <p>Ola, <strong>{{userName}}</strong>.</p>
      <p>Use o codigo abaixo para <strong>{{purpose}}</strong>:</p>
      <div class="otp-box">{{code}}</div>
      <div class="alert-box alert-warning">
        <strong>Expira em {{expiresIn}}.</strong> Se voce nao solicitou este codigo, ignore este email e considere alterar sua senha.
      </div>
      <p style="font-size:12px; color:#999; text-align:center;">Por seguranca, nunca informe este codigo por telefone ou chat.</p>
    `),
    text: `Seu codigo: {{code}}\n\nFinalidade: {{purpose}}\nExpira em: {{expiresIn}}\n\nNunca compartilhe este codigo.\n\n{{companyName}}`,
  },

  [EmailTheme.ACTION_LINK]: {
    name: 'Link de acao / Magic Link',
    description: 'Link de acesso unico para autenticar ou confirmar uma acao sem senha',
    requiredFields: ['userName', 'actionLabel', 'actionUrl', 'expiresIn', 'companyName'],
    subject: '[{{companyName}}] Seu link de acesso',
    html: baseLayout(`
      <h2>Acesse com um clique</h2>
      <p>Ola, <strong>{{userName}}</strong>.</p>
      <p>Clique no botao abaixo para <strong>{{actionLabel}}</strong>. Nenhuma senha necessaria.</p>
      <a class="btn" href="{{actionUrl}}">{{actionLabel}}</a>
      <p style="font-size:13px; color:#666; text-align:center;">Ou copie e cole este link no seu navegador:</p>
      <p style="font-size:12px; word-break:break-all; background:#f4f4f4; padding:10px; border-radius:6px; color:#555;">{{actionUrl}}</p>
      <div class="alert-box alert-warning">
        Este link e valido por <strong>{{expiresIn}}</strong> e so pode ser usado uma vez. Se voce nao solicitou este link, ignore este email.
      </div>
    `),
    text: `Acesse com um clique\n\nOla, {{userName}}.\n\nClique para {{actionLabel}}:\n{{actionUrl}}\n\nValido por: {{expiresIn}} (uso unico).\n\n{{companyName}}`,
  },

  [EmailTheme.REPORT_READY]: {
    name: 'Relatorio pronto',
    description: 'Notifica o usuario que um relatorio ou exportacao esta disponivel para download',
    requiredFields: ['userName', 'reportName', 'generatedAt', 'downloadUrl', 'expiresAt', 'companyName'],
    subject: '[{{companyName}}] Seu relatorio "{{reportName}}" esta pronto',
    html: baseLayout(`
      <h2>Relatorio disponivel para download</h2>
      <p>Ola, <strong>{{userName}}</strong>. O relatorio que voce solicitou foi gerado com sucesso.</p>
      <table class="data">
        <tr><td><strong>Relatorio</strong></td><td>{{reportName}}</td></tr>
        <tr><td><strong>Gerado em</strong></td><td>{{formatDate generatedAt}}</td></tr>
        <tr><td><strong>Link expira em</strong></td><td>{{formatDate expiresAt}}</td></tr>
      </table>
      <a class="btn" href="{{downloadUrl}}">Baixar relatorio</a>
      <p style="font-size:13px; color:#666;">Apos a expiracao, voce precisara gerar o relatorio novamente.</p>
    `),
    text: `Relatorio pronto: {{reportName}}\n\nGerado em: {{generatedAt}}\nBaixar: {{downloadUrl}}\nExpira em: {{expiresAt}}\n\n{{companyName}}`,
  },

  [EmailTheme.ACCOUNT_CREATED_ADMIN]: {
    name: 'Conta criada pelo admin',
    description: 'Notifica um administrador quando uma nova conta de usuario e criada na plataforma',
    requiredFields: ['adminName', 'newUserName', 'newUserEmail', 'newUserRole', 'createdAt', 'dashboardUrl', 'companyName'],
    subject: '[{{companyName}}] Nova conta criada: {{newUserName}}',
    html: baseLayout(`
      <h2>Nova conta criada na plataforma</h2>
      <p>Ola, <strong>{{adminName}}</strong>.</p>
      <p>Um novo usuario foi cadastrado e esta aguardando revisao:</p>
      <table class="data">
        <tr><td><strong>Nome</strong></td><td>{{newUserName}}</td></tr>
        <tr><td><strong>Email</strong></td><td>{{newUserEmail}}</td></tr>
        <tr><td><strong>Perfil</strong></td><td>{{newUserRole}}</td></tr>
        <tr><td><strong>Cadastro em</strong></td><td>{{formatDate createdAt}}</td></tr>
      </table>
      <a class="btn" href="{{dashboardUrl}}">Ver no painel</a>
    `),
    text: `Nova conta criada\n\nUsuario: {{newUserName}}\nEmail: {{newUserEmail}}\nPerfil: {{newUserRole}}\nCadastrado em: {{createdAt}}\n\nVer no painel: {{dashboardUrl}}\n\n{{companyName}}`,
  },
};