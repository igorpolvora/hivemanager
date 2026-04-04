# Workflows n8n - Automação de RH

Este documento descreve os 3 workflows principais a serem configurados no n8n para automatizar processos de RH.

## Pré-requisitos

### Credenciais Necessárias
- **Supabase**: URL e API Key para acesso ao banco de dados
- **Gmail**: Conta de serviço ou OAuth2 para envio de emails
- **Google Workspace Admin SDK**: Credenciais para gerenciamento de usuários
- **Slack**: Bot token para notificações

### Configurações no n8n
1. Instalar nodes necessários:
   - HTTP Request
   - Gmail
   - Slack
   - Supabase
   - Schedule Trigger

2. Configurar credenciais em Settings > Credentials

---

## Workflow 1: Novo Colaborador

**Objetivo**: Automatizar o processo de onboarding quando um novo funcionário é cadastrado no sistema.

### Trigger
- **Tipo**: Webhook
- **Método**: POST
- **URL**: `https://your-domain.com/api/webhooks/new-employee`
- **Headers**: `X-Webhook-Secret: YOUR_WEBHOOK_SECRET`

### Estrutura do Workflow

#### 1. Webhook Trigger
```
Webhook Path: /api/webhooks/new-employee
HTTP Method: POST
Response Mode: Last Node
```

#### 2. Gmail Node - Email de Boas-vindas
```
To: {{$node["Webhook"].json["email"]}}
Subject: Bem-vindo à Empresa, {{$node["Webhook"].json["full_name"]}}!

Template HTML:
Olá {{$node["Webhook"].json["full_name"]}},

Seja muito bem-vindo à nossa empresa!

Seus dados de acesso:
- Email corporativo: {{$node["Webhook"].json["email"]}}
- Senha temporária: será enviada em breve

Para acessar o sistema, visite: https://portal.empresa.com

Atenciosamente,
Equipe de RH
```

#### 3. HTTP Request Node - Criar Conta Google Workspace
```
Method: POST
URL: https://admin.googleapis.com/admin/directory/v1/users
Headers:
  Authorization: Bearer YOUR_GOOGLE_ACCESS_TOKEN
  Content-Type: application/json

Body:
{
  "primaryEmail": "{{$node["Webhook"].json["email"]}}",
  "name": {
    "givenName": "{{$node["Webhook"].json["full_name"].split(' ')[0]}}",
    "familyName": "{{$node["Webhook"].json["full_name"].split(' ').slice(1).join(' ')}}"
  },
  "password": "SENHA_TEMPORARIA_GERADA",
  "changePasswordAtNextLogin": true
}
```

#### 4. Slack Node - Notificar RH
```
Channel: #rh-admissoes
Message:
🎉 Novo colaborador admitido!

Nome: {{$node["Webhook"].json["full_name"]}}
Email: {{$node["Webhook"].json["email"]}}
Cargo: {{$node["Webhook"].json["role"]}}
Departamento: {{$node["Webhook"].json["department"]}}

Conta Google Workspace criada automaticamente.
```

---

## Workflow 2: Solicitação de Férias

**Objetivo**: Notificar gestores sobre novas solicitações de férias pendentes.

### Trigger
- **Tipo**: Schedule Trigger
- **Intervalo**: A cada 15 minutos

### Estrutura do Workflow

#### 1. Schedule Trigger
```
Rule: Every 15 minutes
Timezone: America/Sao_Paulo
```

#### 2. Supabase Node - Buscar Solicitações Pendentes
```
Operation: Select
Table: leave_requests
Filters:
  status = 'pending'
  created_at > '2024-01-01' (para evitar registros antigos)

Columns: id, employee_id, start_date, end_date, reason, created_at
```

#### 3. Supabase Node - Buscar Dados do Funcionário
```
Operation: Select
Table: employees
Filters:
  id = {{$node["Supabase"].json["employee_id"]}}

Columns: full_name, email, manager_id
```

#### 4. Supabase Node - Buscar Dados do Gestor
```
Operation: Select
Table: employees
Filters:
  id = {{$node["Supabase1"].json["manager_id"]}}

Columns: full_name, email
```

#### 5. Gmail Node - Notificar Gestor
```
To: {{$node["Supabase2"].json["email"]}}
Subject: Nova solicitação de férias - {{$node["Supabase1"].json["full_name"]}}

Template HTML:
Olá {{$node["Supabase2"].json["full_name"]}},

{{$node["Supabase1"].json["full_name"]}} solicitou férias:

📅 Período: {{$node["Supabase"].json["start_date"]}} até {{$node["Supabase"].json["end_date"]}}
📝 Motivo: {{$node["Supabase"].json["reason"]}}

Para aprovar ou rejeitar, acesse:
https://portal.empresa.com/dashboard/leaves/{{$node["Supabase"].json["id"]}}

Atenciosamente,
Sistema de RH
```

---

## Workflow 3: Offboarding

**Objetivo**: Automatizar o processo de saída de funcionários.

### Trigger
- **Tipo**: Webhook
- **Método**: POST
- **URL**: `https://your-domain.com/api/webhooks/employee-status-change`
- **Headers**: `X-Webhook-Secret: YOUR_WEBHOOK_SECRET`

### Estrutura do Workflow

#### 1. Webhook Trigger
```
Webhook Path: /api/webhooks/employee-status-change
HTTP Method: POST
Response Mode: Last Node

Expected Payload:
{
  "employee_id": "uuid",
  "email": "user@empresa.com",
  "status": "inactive",
  "full_name": "Nome Completo"
}
```

#### 2. HTTP Request Node - Revogar Acesso Google Workspace
```
Method: DELETE
URL: https://admin.googleapis.com/admin/directory/v1/users/{{$node["Webhook"].json["email"]}}

Headers:
  Authorization: Bearer YOUR_GOOGLE_ACCESS_TOKEN
```

#### 3. Slack Node - Notificar TI
```
Channel: #ti-offboarding
Message:
🚪 Funcionário saindo da empresa

Nome: {{$node["Webhook"].json["full_name"]}}
Email: {{$node["Webhook"].json["email"]}}

✅ Conta Google Workspace desativada

📋 Checklist de equipamentos:
- Devolver notebook
- Devolver crachá de acesso
- Remover acesso às ferramentas
- Backup de dados pessoais

Por favor, confirme quando os equipamentos forem devolvidos.
```

---

## Configuração de Produção

### 1. URLs do Webhook
Substitua `your-domain.com` pela URL real do seu deployment.

### 2. Credenciais Seguras
- Use variáveis de ambiente no n8n
- Configure rotação automática de tokens
- Use contas de serviço quando possível

### 3. Monitoramento
- Configure alertas para falhas nos workflows
- Monitore logs de execução
- Teste workflows regularmente

### 4. Rate Limiting
- Configure delays apropriados entre requests
- Implemente retry logic com backoff
- Monitore limites de API (Gmail, Google Workspace, Slack)

---

## Troubleshooting

### Problemas Comuns

1. **Webhook não dispara**
   - Verificar se URL está correta
   - Confirmar webhook secret
   - Checar logs do Next.js

2. **Email não é enviado**
   - Verificar credenciais Gmail
   - Confirmar permissões de envio
   - Checar quota diária

3. **Erro na API Google Workspace**
   - Verificar token de acesso
   - Confirmar permissões de admin
   - Checar se usuário já existe

4. **Notificação Slack falha**
   - Verificar bot token
   - Confirmar permissões do canal
   - Checar se canal existe</content>
<parameter name="filePath">/home/igor/Documents/Java/WorkSpace/Hive/hr-automation/src/docs/n8n-workflows.md