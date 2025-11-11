Rabisc4dor Bot (Venom) - Prepared for +5511957889233
====================================================

Conteúdo:
- server.js
- package.json
- Procfile (opcional)

Como usar (local):
1. Instale Node.js (>=14).
2. Na pasta do projeto, rode:
   npm install
   npm start
3. Abra os logs; Venom perguntará para escanear o QR code. No app do WhatsApp:
   Configurações -> Aparelhos conectados -> Conectar um aparelho -> escanear QR.

Como deploy no Render.com:
1. Crie repositório no GitHub com esses arquivos.
2. Em render.com crie um Web Service conectado ao repositório.
3. Build Command: npm install
   Start Command: npm start
4. Deploy. Caso o container reinicie pode ser necessário re-scanner do QR (no plano gratuito).

Observações importantes:
- A sessão do Venom pode expirar se o container for reiniciado. Use armazenamento persistente de sessão para evitar re-logins.
- Evite envios massivos automáticos para não correr risco de bloqueio pelo WhatsApp.
- O ADMIN_NUMBER foi configurado para '5511957889233@c.us' para receber notificações internas.

Suporte:
Se quiser, eu posso:
- Subir o repositório no seu GitHub (se você me fornecer permissões ou o repo),
- Adicionar persistência de sessão (ex: Redis),
- Incluir envio de imagens/arquivos automáticos.
