# 🚀 Deploy n8n no Railway

Guia completo para hospedar n8n (grátis) no Railway e integrar com HR Automation.

---

## 📋 Pré-requisitos

- Conta GitHub com o repositório `hivemanager`
- Conta Railway (free tier: $5 crédito/mês)
- Domínio do HR Automation (Vercel ou outro)

---

## 🎯 Passo a Passo: Deploy no Railway

### 1️⃣ Criar conta Railway

1. Acesse https://railway.app
2. Clique em "Start a New Project"
3. Escolha "Deploy from GitHub repo"
4. Conecte sua conta GitHub
5. Selecione o repositório `hivemanager`

### 2️⃣ Configurar Railway.json

O arquivo `railway.json` já está configurado com:
- ✅ Dockerfile customizado (Dockerfile.n8n)
- ✅ Build e deploy automático
- ✅ Health checks
- ✅ Variáveis de ambiente padrão

**Não é necessário editá-lo**, mas se quiser revisar:

```bash
cat railway.json | jq '.'
```

### 3️⃣ Adicionar Variáveis de Ambiente

No Dashboard do Railway:

1. Vá para **Settings > Variables**
2. Adicione as seguintes variáveis:

```bash
# Core
N8N_PROTOCOL=https
N8N_PORT=3000
GENERIC_TIMEZONE=America/Sao_Paulo

# Database
DB_TYPE=sqlite
DB_SQLITE_DATABASE=/data/database.sqlite

# Encryption (gere com: openssl rand -hex 32)
N8N_ENCRYPTION_KEY=<seu-valor-aleatório-aqui>

# Security
N8N_USER_MANAGEMENT_DISABLED=false

# Logging
N8N_LOG_LEVEL=warn
N8N_METRICS=true

# HR Automation Integration
HR_AUTOMATION_WEBHOOK_SECRET=<seu-webhook-secret>
HR_AUTOMATION_WEBHOOK_URL=https://seu-dominio-hr.vercel.app/api/webhooks/new-employee
```

### 4️⃣ Gerar Chaves de Segurança

```bash
# Gerar N8N_ENCRYPTION_KEY
openssl rand -hex 32
# Resultado: a7f8e3b9c2d4f1a6e8c9b2d4f1a6e8c9b2d4f1a...

# Gerar HR_AUTOMATION_WEBHOOK_SECRET (se ainda não tiver)
openssl rand -hex 32
# Resultado: b2d4f1a6e8c9b2d4f1a6e8c9b2d4f1a6e8c9...
```

### 5️⃣ Deploy

1. Volte ao Dashboard do Railway
2. Clique em "Deploy"
3. Aguarde ~5-10 minutos
4. Quando pronto, você verá:
   - ✅ Status: "Running"
   - ✅ URL: `seu-projeto-abcdef.railway.app`

---

## 🔗 Encontrar Seu Domínio Railway

1. No Dashboard → **Settings > Domains**
2. Você verá algo como: `seu-projeto-abcdef.railway.app`
3. Este é seu `N8N_HOST`

---

## ⚙️ Configuração Inicial no n8n

Quando acessar pela primeira vez:

### 1. Acessar n8n

```
https://seu-projeto-abcdef.railway.app
```

### 2. Criar Credenciais

**Para Supabase:**
- Settings → Credentials
- Adicionar "Supabase" credential
- Use URL e API KEY do seu projeto

**Para Gmail:**
- Adicionar "Gmail" credential
- Conectar sua conta Google

**Para Slack:**
- Adicionar "Slack" credential
- Gerar token de bot

---

## 🔄 Integração com HR Automation

### 1. Configurar Webhook no n8n

No seu workflow do n8n:

1. Trigger: Webhook
2. Configure:
   - **Webhook URL**: Aquela que o n8n fornece
   - **Method**: POST
   - **Auth**: Adicionar header `X-Webhook-Secret: <seu-secret>`

### 2. Configurar HR Automation para chamar n8n

No seu `HR Automation` backend, ao criar novo employee:

```typescript
// src/app/api/webhooks/new-employee/send-to-n8n.ts
import crypto from 'crypto';

async function triggerN8nWorkflow(employeeData: any) {
  const n8nWebhook = process.env.N8N_WEBHOOK_URL;
  const secret = process.env.N8N_WEBHOOK_SECRET;
  
  // Preparar payload
  const payload = JSON.stringify(employeeData);
  
  // Gerar assinatura
  const signature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  // Enviar para n8n
  const response = await fetch(n8nWebhook, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Webhook-Secret': signature,
    },
    body: payload,
  });
  
  return response.json();
}
```

---

## 📊 Monitorar uso no Railway

### Cost
- **Free tier**: $5 crédito/mês
- **CPU/RAM**: compartilhado
- **Banda**: ilimitada
- **Armazenamento**: 1GB incluído

### Onde ver
- Dashboard → **Usage**
- Você vê custo em tempo real
- Com uso leve: ~$0-2/mês

---

## 🆘 Troubleshooting

### n8n não inicia
```bash
# Verificar logs
railway logs -t https://seu-projeto-abcdef.railway.app

# Comum: falta de N8N_ENCRYPTION_KEY
# Solução: adicionar variável com openssl rand -hex 32
```

### Webhook não funciona
```bash
# 1. Verificar URL do webhook
# Deve ser: https://seu-projeto-abcdef.railway.app/webhook/<id>

# 2. Verificar secret
# Must match X-Webhook-Secret header

# 3. Testar com curl
curl -X POST https://seu-projeto-abcdef.railway.app/webhook/seu-id \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Secret: seu-secret" \
  -d '{"test": "data"}'
```

### Banco de dados cheio
```bash
# n8n usa SQLite por padrão (~8MB)
# Se precisar limpar: remover `/data/database.sqlite`
# Railway recria automaticamente
```

---

## 📈 Scale para Produção

Se o n8n crescer:

### Opção 1: PostgreSQL no Railway
```bash
# No Railway, adicionar "PostgreSQL" como novo serviço
# Depois conectar n8n ao Postgres

# Variáveis:
DB_TYPE=postgresdb
DB_POSTGRESDB_HOST=localhost
DB_POSTGRESDB_PORT=5432
DB_POSTGRESDB_DATABASE=n8n
DB_POSTGRESDB_USER=postgres
DB_POSTGRESDB_PASSWORD=***
```

### Opção 2: Railway Pro ($20/mês)
```
- CPU dedicado
- RAM aumentado
- Suporte prioritário
```

---

## 🛡️ Segurança

### Checklist
- ✅ HTTPS forçado (Railway fornece certif. automático)
- ✅ Webhook secret protegido
- ✅ Variáveis sensíveis em Environment Variables (não no código)
- ✅ Acesso SSH desabilitado por padrão
- ✅ Health checks ativos

### Backup

Railway não faz backup automático. Para backup manual:

```bash
# 1. Conectar ao container
railroad shell

# 2. Fazer backup do banco
cp /data/database.sqlite /data/backup-$(date +%s).sqlite

# 3. Ou exportar via n8n UI
# Settings → Export workflows
```

---

## 📞 Próximos Passos

1. ✅ Criar conta Railway e conectar GitHub
2. ✅ Gerar chaves de segurança (openssl)
3. ✅ Adicionar variáveis de ambiente
4. ✅ Deploy e aguardar 5-10 min
5. ✅ Acessar n8n UI
6. ✅ Criar credenciais (Supabase, Gmail, Slack)
7. ✅ Criar workflow para novo employee
8. ✅ Testar webhook com curl
9. ✅ Testar integração com HR Automation
10. ✅ Configurar backups

---

## 📚 Referências

- [Railway Docs](https://docs.railway.app)
- [n8n Docker](https://docs.n8n.io/hosting/docker/docker-examples/)
- [railway.json Schema](https://railway.app/railway.schema.json)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)

---

## 💡 Dicas Pro

### Usar Railway CLI para desenvolver localmente
```bash
# Instalar
npm install -g @railway/cli

# Login
railway login

# Ligar variáveis do Railway localmente
railway run npm run dev

# Ver logs em tempo real
railway logs -f
```

### Automação: Deploy automático ao push
Railway detecta automaticamente mudanças no GitHub e faz deploy.

Não é necessário fazer nada - funciona out-of-the-box! 🎉

---

## ✨ Resultado Final

Você terá:
- ✅ n8n rodando em `https://seu-projeto.railway.app`
- ✅ SQLite database persistente
- ✅ Webhooks funcionando
- ✅ Integração com HR Automation
- ✅ Encriptação de dados
- ✅ Monitoring e health checks
- ✅ HTTPS automático
- ✅ Tudo por ~$0-5/mês! 🚀

