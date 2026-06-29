export const baseLayout = (content: string, footerText = '') => `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; background: #f4f4f4; color: #333; }
    .wrapper { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: #1a73e8; padding: 32px; text-align: center; }
    .header h1 { color: #fff; font-size: 24px; letter-spacing: 1px; }
    .body { padding: 40px 32px; line-height: 1.7; }
    .body p { margin-bottom: 16px; }
    .btn { display: inline-block; margin: 24px 0; padding: 14px 32px; background: #1a73e8; color: #fff !important; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; }
    .divider { border: none; border-top: 1px solid #eee; margin: 24px 0; }
    .alert-box { padding: 16px 20px; border-radius: 6px; margin: 20px 0; }
    .alert-success { background: #e8f5e9; border-left: 4px solid #43a047; }
    .alert-warning { background: #fff8e1; border-left: 4px solid #ffb300; }
    .alert-danger  { background: #fce4ec; border-left: 4px solid #e53935; }
    .footer { background: #f9f9f9; padding: 20px 32px; text-align: center; font-size: 12px; color: #999; }
    .footer a { color: #1a73e8; text-decoration: none; }
    table.data { width: 100%; border-collapse: collapse; margin: 20px 0; }
    table.data th { background: #f0f4ff; padding: 10px; text-align: left; border: 1px solid #ddd; font-size: 13px; }
    table.data td { padding: 10px; border: 1px solid #ddd; font-size: 14px; }
    .total-row td { font-weight: bold; background: #f0f4ff; }
    .otp-box { font-size: 36px; font-weight: bold; letter-spacing: 10px; color: #1a73e8; text-align: center; padding: 24px; background: #f0f4ff; border-radius: 8px; margin: 24px 0; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header"><h1>{{companyName}}</h1></div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p>${footerText || '&copy; {{year}} {{companyName}}. Todos os direitos reservados.'}</p>
      <p style="margin-top:8px;"><a href="{{unsubscribeUrl}}">Cancelar inscrição</a> &nbsp;|&nbsp; <a href="{{privacyUrl}}">Privacidade</a></p>
    </div>
  </div>
</body>
</html>
`;
