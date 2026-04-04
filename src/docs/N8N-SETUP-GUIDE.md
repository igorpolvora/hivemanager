# 🔗 N8N Integration - Guia Passo-a-Passo

**Última Atualização**: 4 de Abril de 2026  
**Status**: ✅ Backend integrado, pronto para testar

---

## 📋 O Que Foi Feito

✅ Criado endpoint `/api/send-to-n8n` que envia dados de novo funcionário para n8n  
✅ Integrado ao fluxo de criação de funcionário (formulário)  
✅ Build testado e passando ✓  
✅ Código commitado no GitHub  

---

## 🚀 Como Testar - OPÇÃO 1: Local (Recomendado para Desenvolvimento)

### Passo 1️⃣ - Inicie o n8n Localmente

```bash
# Terminal 1: n8n
cd /home/igor/Documents/Java/WorkSpace/Hive/hr-automation
docker-compose -f docker-compose.n8n.yml up -d

# Verifique se está rodando:
docker ps | grep n8n

# Abra no navegador:
# http://localhost:5678
```

**Esperado**: Página de setup do n8n

---

### Passo 2️⃣ - Configure n8n

1. Abra **http://localhost:5678**
2. Crie uma conta (email e senha simples para teste)
3. Clique **"Skip"** para não usar credenciais externas por enquanto

---

### Passo 3️⃣ - Crie o Primeiro Workflow

1. Dashboard do n8n → **"Create New Workflow"**
2. Nomeie: **"Novo Colaborador"**
3. Clique **"Save"**

---

### Passo 4️⃣ - Configure o Webhook Trigger

1. Clique **"Add node"** (ícone +)
2. Procure por **"Webhook"**
3. Clique nele
4. Configure:
   - **HTTP Method**: POST
   - **Execution**: Execute Workflow
   - Deixe todo o resto como padrão

5. Clique o ícone "Copiar" (*Copy*) para copiar a URL do webhook

**Exemplo de URL**:
```
http://localhost:5678/webhook/abc123def456xyz
```

6. **GUARDE ESTA URL** - você vai precisar!

---

### Passo 5️⃣ - Adicione Um Node de Teste

1. Clique **"Add node"** novamente
2. Procure por **"Slack"** (ou **"HTTP Request"** se não tiver Slack)
3. Selecione
4. Configure credenciais (ou deixe em branco por enquanto)
5. **IMPORTANTE**: Mude o nome para algo descritivo, tipo **"Teste Slack"**

---

### Passo 6️⃣ - Salve e Ative o Workflow

1. Clique **"Save"** (toolbar superior)
2. Clique **"Activate"** (botão superior direito, fica vermelho quando ativado)

✅ Seu workflow está **ATIVO**

---

### Passo 7️⃣ - Configure as Variáveis de Ambiente no HR

1. Abra o arquivo `.env.local`:
```bash
nano /home/igor/Documents/Java/WorkSpace/Hive/hr-automation/.env.local
```

2. Adicione/Atualize essas linhas:
```
# N8N Integration
N8N_WEBHOOK_URL=http://localhost:5678/webhook/seu-uuid-aqui
N8N_WEBHOOK_SECRET=seu-secret-muito-seguro-123
```

> A URL é a que você copiou no Passo 4️⃣

3. Salve (Ctrl+X → Y → Enter)

---

### Passo 8️⃣ - Inicie o Servidor HR

```bash
# Terminal 2: HR Automation
cd /home/igor/Documents/Java/WorkSpace/Hive/hr-automation
npm run dev

# Esperado:
# ▲ Next.js 16.2.2
# - Local:        http://localhost:3000
```

---

### Passo 9️⃣ - Teste Criar um Novo Funcionário

1. Abra **http://localhost:3000**
2. Faça **Login** com suas credenciais
3. Vá para **Dashboard** → **Funcionários** → **Novo Funcionário**
4. Preencha o formulário (3 steps)
5. Clique **"Criar"**

---

### Passo 🔟 - Verifique a Integração

**Esperado - No n8n**:
- Você verá um painel com **"Last execution"** mostrando sucesso ✅
- Deve ter recebido os dados enviados pelo HR

**Como verificar**:
1. Volte para a aba do n8n
2. Clique no workflow **"Novo Colaborador"**
3. Procure por um painel com informações de execução
4. Veja se há um item recente (deve ter "datetime" recente)

**Se não funcionou**:
- ❌ Verificar console do HR (`npm run dev` - veja terminal)
- ❌ Verificar logs do n8n (http://localhost:5678)
- ❌ Confirmar .env.local com URL/secret corretos

---

## 🚀 Como Testar - OPÇÃO 2: Railway (Produção)

### Pre-requisitos
- [ ] GitHub push feito ✅ (já fez)
- [ ] Vercel com deploy ✅ (já fez ou vai fazer)
- [ ] Railway CLI instalado

### Passo 1️⃣ - Deploy n8n no Railway

```bash
# Instale Railway CLI
npm install -g @railway/cli

# Faça login (permite acesso via browser)
railway login

# Crie/configure projeto
cd /home/igor/Documents/Java/WorkSpace/Hive/hr-automation
railway init --name "hr-automation-n8n"

# Configure variáveis
railway variables set N8N_ENCRYPTION_KEY=$(openssl rand -hex 32)
railway variables set WEBHOOK_URL=https://seu-hr-app.vercel.app/api/webhooks/new-employee

# Deploy!
railway up
```

### Passo 2️⃣ - Obtenha URL do n8n Railway

```bash
railway open
```

Você verá: `https://n8n-production.up.railway.app` (exemplo)

---

## 📊 Workflow Completo - Novo Colaborador

Aqui está o workflow IDEAL que você deve criar:

```
┌─ Webhook Trigger
│  └─ Recebe: employee_id, full_name, email, role, dept, hire_date
│
├─ HTTP Request Node (Opcional)
│  └─ Registra em analytics
│
├─ Gmail Node ✉️
│  ├─ To: {{$json.email}}
│  ├─ Subject: Bem-vindo à empresa, {{$json.full_name}}!
│  └─ Body: Template com dados de acesso
│
├─ Supabase Node 📊
│  ├─ Operation: Insert
│  ├─ Table: employee_communications
│  └─ Data: email_sent=true, date=now()
│
└─ Slack Node 💬
   ├─ Channel: #rh-admissoes
   └─ Message: 🎉 {{$json.full_name}} admitido!
               Email: {{$json.email}}
               Cargo: {{$json.role}}
```

---

## 🧪 Teste com cURL (Direto no Terminal)

Se quiser testar sem criar um employee no formulário:

```bash
# Copie a URL do webhook do n8n
WEBHOOK_URL="http://localhost:5678/webhook/seu-uuid"

# Envie dados teste
curl -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "employee_id": "123e4567-e89b-12d3-a456-426614174000",
    "full_name": "João Teste",
    "email": "joao@teste.com",
    "role": "Desenvolvedor",
    "department": "Ti",
    "hire_date": "2026-04-04"
  }'

# Esperado: Webhook ativado no n8n ✅
```

---

## ✅ Checklist de Verificação

- [ ] n8n iniciado (local ou Railway)
- [ ] Webhook criado e URL copiada
- [ ] `.env.local` atualizado com URL e secret
- [ ] Servidor HR rodando (`npm run dev`)
- [ ] Novo funcionário criado via formulário
- [ ] Dados recebidos no n8n (verify execution)
- [ ] Console do HR mostra "Successfully sent employee data to n8n"
- [ ] n8n mostra última execução bem-sucedida

---

## 🔧 Troubleshooting

| Problema | Solução |
|----------|---------|
| Webhook não recebe dados | Verifique URL do n8n em `.env.local` |
| Erro 401 no n8n | Secret não corresponde - gere outro |
| "Failed to send to n8n" no console | n8n pode estar offline - verifique `docker ps` |
| HR redireciona para login | Autenticação não configurada - confirm `.env.local` Supabase |
| Workflow não se executa | Ative o workflow (botão vermelho no n8n) |

---

## 📚 Próximos Workflows a Criar

Após garantir que o primeiro workflow funcione:

1. **Requisição de Férias** (triggered a cada 15min)
   - Busca leave_requests pendentes no Supabase
   - Envia email para gerente

2. **Offboarding** (triggered via webhook)
   - Recebe employee_status = "inactive"
   - Remove acesso Google Workspace
   - Notifica time

3. **Documento Upload** (triggered via webhook)
   - Recebe document_id
   - Valida e processa arquivo
   - Atualiza status no Supabase

---

## 🎉 Próximo Passo

Quando confirmar que funciona, você pode:
- ✅ fazer o Deploy na Vercel (se não fez)
- ✅ Ativar RLS no Supabase (segurança)
- ✅ Testar webhook endpoint `/api/webhooks/new-employee` com n8n enviando dados para HR

---

**Precisa de ajuda?** Volte aqui com print do erro! 📸
