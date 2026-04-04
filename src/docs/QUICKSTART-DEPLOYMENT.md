# 🚀 Guia Rápido: Hospedar HR Automation + n8n

Comparação de opções e setup rápido.

---

## 📊 Comparação de Hosting

| Serviço | HR Automation | n8n | Custo/mês | Downtime SLA | Notas |
|---------|--------------|-----|-----------|-------------|-------|
| **Vercel** | ✅ Excelente | ✗ Não suporta | $20+ | 99.95% | Melhor para Next.js |
| **Railway** | ✅ Bom | ✅ Perfeito | $5-15 | 99.9% | Recomendado: tudo junto |
| **Heroku** | ✅ Bom | ✅ Bom | $25+ | 99.9% | Free tier descontinuado |
| **AWS** | ✅ Complexo | ✅ Complexo | $10-50+ | 99.99% | Para escala grande |
| **Docker local** | ✗ Não | ✅ Sim | R$0 | Manual | Só dev local |

---

## ⚡ Setup Recomendado (Railway)

### Infraestrutura
```
Railway Project: "hive-automation"
├─ Service 1: HR Automation (Next.js)
│  ├─ Memory: 512MB (free tier)
│  ├─ CPU: Compartilhado
│  └─ Cost: ~$5/mês
│
├─ Service 2: n8n (Node.js)
│  ├─ Database: SQLite (local)
│  ├─ Memory: 512MB (free tier)
│  └─ Cost: ~$5/mês
│
└─ Storage: Railway Volumes
   ├─ HR DB: Supabase (externo)
   └─ n8n DB: SQLite 8MB
```

### URLs
```
HR Automation: https://hr-automation-abc.railway.app
n8n:           https://hive-n8n-xyz.railway.app
```

---

## 🎯 Deploy em 15 Minutos

### 1. HR Automation no Vercel (Alternativa)

```bash
# Se preferir Vercel para HR (mais rápido)
npm i -g vercel
vercel deploy --prod

# Após deploy, você receberá URL tipo:
# https://hr-automation-igorvlora.vercel.app
```

### 2. n8n no Railway

```bash
# A. Executor o script de prep
./scripts/deploy-n8n-railway.sh

# B. Preencher .env.railway.local com URLs finais
nano .env.railway.local

# C. Fazer push
git push origin main

# D. No Railway Dashboard
# New Project → Deploy from GitHub → Select hivemanager

# E. Adicionar variáveis (copiar de .env.railway.local)

# F. Deploy
# Click "Deploy"

# G. Aguardar ~5-10 min e copiar URL final
# https://hive-n8n-xyz.railway.app
```

---

## 🔗 Integração: HR Automation → n8n

### Fluxo de Dados

```
1. Novo Employee criado no HR (formulário)
   ↓
2. HR salva no Supabase
   ↓
3. HR chama webhook do n8n
   POST https://hive-n8n-xyz.railway.app/webhook/...
   ↓
4. n8n processa:
   - Valida dados
   - Envia email Gmail
   - Cria conta Google
   - Notifica Slack
   ↓
5. Retorna status para HR
```

### Configurar no n8n

1. Copiar URL do webhook n8n
2. Atualize em HR: `.env.local`
   ```
   N8N_WEBHOOK_URL=https://hive-n8n-xyz.railway.app/webhook/...
   N8N_WEBHOOK_SECRET=seu-secret
   ```
3. Create workflow em n8n com Webhook trigger
4. Testar com curl

---

## 💰 Custos Estimados

### Primeira Opção: Railway (Tudo junto)
```
Railway:
  Service HR + n8n: $10-15/mês (free tier)

Supabase (externo):
  Gratuito até 1M queries/mês

Domínios (opcional):
  .app: R$ 100+/ano

TOTAL: ~R$ 50-100/mês
```

### Segunda Opção: Vercel + Railway
```
Vercel (HR apenas):
  Pro: $20/mês (ou free tier)

Railway (n8n):
  $5-10/mês

Supabase:
  Gratuito

TOTAL: ~R$ 80-150/mês
```

---

## 📝 Checklist de Deploy

### ✅ Antes de Deploy

- [ ] Todos os commits no main
- [ ] `.env.railway.local` criado
- [ ] Chaves openssl geradas
- [ ] Railway.json validado
- [ ] Dockerfile.n8n funcionando localmente

### ✅ Durante Deploy

- [ ] Repositório GitHub conectado ao Railway
- [ ] Variáveis de ambiente adicionadas
- [ ] Health checks passando
- [ ] Logs verificados (sem erros)

### ✅ Depois de Deploy

- [ ] HR Automation acessível (https://...)
- [ ] n8n acessível (https://...)
- [ ] Webhook n8n gerando eventos
- [ ] Testar novo employee end-to-end
- [ ] Confirmar emails recebidos
- [ ] Verificar logs de erro

---

## 🔐 Segurança em Produção

### Antes de Ir Live

- [ ] HTTPS ativado (Railway automático)
- [ ] Variáveis sensíveis em Environment (não no código)
- [ ] `.env.local` no `.gitignore` (verificado)
- [ ] Webhook secret validado (HMAC)
- [ ] Rate limiting ativado (n8n)
- [ ] Backup habilitado (Railway volumes)
- [ ] Alertas configurados (falhas)
- [ ] Senha 2FA em todas contas

### URLs Finais (Exemplos)

```
HR Automation (Vercel):
https://hivemanager.vercel.app

n8n (Railway):
https://hive-n8n.railway.app

Webhook n8n (para chamar):
https://hive-n8n.railway.app/webhook/abc123...
```

---

## 🧪 Testar End-to-End

```bash
# 1. Acessar HR Automation
open https://hivemanager.vercel.app

# 2. Criar novo employee
# Form → Submit

# 3. Verificar n8n
open https://hive-n8n.railway.app

# 4. Ver workflow executado
# Executions → última rodada

# 5. Confirmar resultados
# Email recebido? Gmail criou conta? Slack notificado?
```

---

## 🛠️ Troubleshooting

### n8n não inicia
```bash
# Ver logs
railway logs

# Comum: falta N8N_ENCRYPTION_KEY
# Solução: adicionar variável com openssl rand -hex 32
```

### Webhook não funciona
```bash
# Testar manualmente
curl -X POST https://hive-n8n.railway.app/webhook/... \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'

# Verificar header X-Webhook-Secret
```

### Deploy falha
```bash
# Verificar buildlog no Railway
# Comum problemas:
# - Node version incompatível
# - Falta de dependências
# - Variables não definidas
```

---

## 📊 Monitoramento

### Verificar Saúde

```bash
# HR Automation (Next.js)
curl https://hivemanager.vercel.app/api/health

# n8n
curl https://hive-n8n.railway.app/health

# Webhook
curl -X POST https://hive-n8n.railway.app/webhook/test \
  -H "Content-Type: application/json" \
  -d '{}'
```

### Logs em Tempo Real

```bash
# Railway CLI
npm i -g @railway/cli
railway login
railway logs -f

# Vercel
vercel logs --follow
```

---

## 🚀 Próximas Etapas

1. **Agora (15 min)**
   - [ ] Executar `./scripts/deploy-n8n-railway.sh`
   - [ ] Editar `.env.railway.local`
   - [ ] Fazer git push

2. **Dentro de 1 hora**
   - [ ] Acesse railway.app
   - [ ] Selecione repositório
   - [ ] Adicione variáveis de ambiente
   - [ ] Clique Deploy

3. **Dentro de 2 horas**
   - [ ] Acessar HR Automation (Vercel)
   - [ ] Acessar n8n (Railway)
   - [ ] Conectar credenciais (Gmail, Slack, etc)
   - [ ] Criar workflow de teste

4. **Dentro de 4 horas**
   - [ ] Testar novo employee end-to-end
   - [ ] Confirmar todos workflows executando
   - [ ] Setup backups
   - [ ] Configurar alertas

---

## 📚 Links Úteis

- [Railway Docs](https://docs.railway.app)
- [Vercel Docs](https://vercel.com/docs)
- [n8n Self-Hosted](https://docs.n8n.io/hosting/docker/)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

---

## 💬 Suporte

- Documentação completa em `src/docs/`
- Railway: https://railway.app/support
- n8n: https://community.n8n.io
- GitHub Issues: https://github.com/igorpolvora/hivemanager

---

## ✨ Pronto!

Você terá um sistema completo de HR Automation com:
- ✅ HR Web App (Next.js + Supabase)
- ✅ Automation Engine (n8n + workflows)
- ✅ Tudo em HTTPS
- ✅ Escalável
- ✅ ~R$ 50-100/mês
- ✅ Production-ready 🎉

