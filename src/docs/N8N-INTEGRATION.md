# 🔄 Integração n8n com HR Automation

Guia para integrar n8n workflows com o sistema de HR Automation.

---

## 📐 Arquitetura

```
HR Automation (Next.js)
    ↓
    └─→ POST /api/webhooks/new-employee
            ↓
            └─→ n8n Webhook Trigger
                    ↓
                    ├─→ Enviar Email (Gmail)
                    ├─→ Criar Conta Google
                    └─→ Notificar Slack
```

---

## 🔌 Webhook n8n ↔ HR Automation

### Step 1: Criar Webhook Trigger no n8n

1. Novo Workflow no n8n
2. Adicionar node "Webhook"
3. Configurar:
   - **Method**: POST
   - **Auth**: Header-based
   - **Response Mode**: Last Node

### Step 2: Gerar URL do Webhook

n8n fornecerá algo como:
```
https://seu-projeto.railway.app/webhook/abc123def456
```

### Step 3: Configurar no HR Automation

Arquivo: `src/app/api/send-to-n8n.ts`

```typescript
// Novo endpoint para enviar dados ao n8n
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Informações do n8n
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL!;
    const webhookSecret = process.env.N8N_WEBHOOK_SECRET!;
    
    // Preparar payload
    const payload = JSON.stringify(body);
    const signature = crypto
      .createHmac('sha256', webhookSecret)
      .update(payload)
      .digest('hex');
    
    // Enviar para n8n
    const response = await fetch(n8nWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Secret': signature,
        'User-Agent': 'HR-Automation/1.0',
      },
      body: payload,
    });
    
    if (!response.ok) {
      throw new Error(`n8n responded with ${response.status}`);
    }
    
    const result = await response.json();
    return NextResponse.json(result);
    
  } catch (error) {
    console.error('Error sending to n8n:', error);
    return NextResponse.json(
      { error: 'Failed to send to n8n' },
      { status: 500 }
    );
  }
}
```

### Step 4: Variáveis de Ambiente

Adicionar ao `.env.local`:
```
N8N_WEBHOOK_URL=https://seu-projeto.railway.app/webhook/abc123def456
N8N_WEBHOOK_SECRET=seu-webhook-secret-aqui
```

---

## 🎯 Workflows Recomendados

### Workflow 1: Novo Colaborador

**Trigger**: POST webhook com dados de novo employee

**Nodes:**
1. Webhook (trigger)
2. Supabase (buscar manager info)
3. Gmail (enviar email boas-vindas)
4. HTTP Request (criar conta Google)
5. Slack (notificar #rh)

**Entrada (JSON):**
```json
{
  "employee_id": "550e8400-e29b-41d4-a716-446655440000",
  "full_name": "João Silva",
  "email": "joao@empresa.com",
  "role": "Desenvolvedor",
  "department": "Engenharia",
  "manager_id": "550e8400-e29b-41d4-a716-446655440001"
}
```

### Workflow 2: Aprovação de Férias

**Trigger**: PostgreSQL Poll (a cada 15 min)

**Query:**
```sql
SELECT * FROM leave_requests 
WHERE status = 'pending' 
AND created_at > NOW() - INTERVAL '24 hours'
```

**Nodes:**
1. Supabase (buscar requests pendentes)
2. Supabase (buscar dados do manager)
3. Gmail (enviar para aprovar/rejeitar)

### Workflow 3: Offboarding

**Trigger**: Webhook (status = 'inactive')

**Nodes:**
1. Webhook (trigger)
2. HTTP Request (revogar acesso Google)
3. Slack (notificar TI)
4. Email (confirmação ao employee)

---

## 🔐 Segurança

### Headers Obrigatórios

Sempre validar no webhook do n8n:

```javascript
// No workflow n8n, após o Webhook trigger
// Adicionar node: JavaScript
// Validar signature

const crypto = require('crypto');
const secret = process.env.N8N_WEBHOOK_SECRET;
const signature = $node["Webhook"].headers['x-webhook-secret'];

// Gerar hash esperado
const hash = crypto
  .createHmac('sha256', secret)
  .update(JSON.stringify(this.getInputData()))
  .digest('hex');

if (signature !== hash) {
  throw new Error('Invalid signature');
}

return this.getInputData();
```

### Rate Limiting

n8n suporta rate limiting nativo:
- Settings → Rate Limit
- Configurar limites por IP/usuário

---

## 🧪 Testes

### Testar Webhook do n8n

```bash
# Obter URL do webhook (copiar do n8n UI)
WEBHOOK_URL="https://seu-projeto.railway.app/webhook/abc123def456"
SECRET="seu-secret"

# Preparar payload
PAYLOAD='{"employee_id":"test","full_name":"Test User","email":"test@example.com"}'

# Gerar signature
SIGNATURE=$(echo -n "$PAYLOAD" | openssl dgst -sha256 -hmac "$SECRET" -hex | awk '{print $2}')

# Enviar
curl -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Secret: $SIGNATURE" \
  -d "$PAYLOAD"
```

### Teste com n8n

1. Abrir workflow no n8n
2. Clicar em "Test Workflow"
3. Webhook mode: "Using URL"
4. n8n fornecerá URL temporária para teste
5. Usar curl (acima) para testar

---

## 📊 Monitoramento

### Logs no n8n

1. Dashboard → Executions
2. Ver histórico de cada workflow
3. Clicar para detalhes da execução

### Alertas

Configurar notificações:
- Settings → Notifications
- Slack, Email para erros/sucesso

### Métricas

n8n coleta:
- Tempo de execução
- Taxa de erro
- Workflows acionados

Acessar em: `/metrics` (Prometheus format)

---

## 🛠️ Debugging

### Workflow não executa
```
1. Verificar webhook trigger está ativado
2. Ver logs em Executions
3. Testar manualmente com curl
4. Verificar headers X-Webhook-Secret
```

### Email não envia
```
1. Verificar credenciais Gmail
2. Verificar template está correto
3. Ver logs de erro do node Gmail
4. Testar com email simples primeiro
```

### API Google falha
```
1. Verificar token de acesso
2. Renovar se expirado
3. Verificar permissões no Google Admin
4. Testar com curl primeiro
```

---

## 🚀 Deployment Checklist

- [ ] Webhook URL gerada no n8n
- [ ] Secret gerado e configurado
- [ ] Credenciais Supabase, Gmail, Slack adicionadas
- [ ] Workflows testados localmente
- [ ] Endpoint no HR Automation pronto
- [ ] Variáveis de ambiente configuradas
- [ ] Rate limiting ativado
- [ ] Logs configurados
- [ ] Alertas e notificações ativas
- [ ] Backups habilitados

---

## 📞 Troubleshooting

| Problema | Solução |
|----------|---------|
| Webhook não dispara | Verificar URL e secret |
| Email não chega | Verificar credenciais Gmail |
| Google API error | Renovar token/permissões |
| Timeout | Aumentar timeout em HTTP node |
| Rate limit | Adicionar delay entre execuções |

---

## 🎓 Aprender Mais

- [n8n Docs](https://docs.n8n.io)
- [n8n Workflows](https://n8n.io/workflows)
- [n8n Community](https://community.n8n.io)
- [Webhook Best Practices](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/)

---

## 💬 Suporte

- Documentação local: `src/docs/RAILWAY-DEPLOYMENT.md`
- n8n Discord: https://discord.n8n.io
- Issues no GitHub: https://github.com/n8n-io/n8n/issues

