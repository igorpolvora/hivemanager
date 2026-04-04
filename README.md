# Hive Manager

> Sistema de automação do ciclo de vida do colaborador — da admissão ao desligamento.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?style=flat-square&logo=vercel)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

**Demo:** [hivemanager-final.vercel.app](https://hivemanager-final.vercel.app)

---

## O que é

HiveManager é uma plataforma web de gestão de colaboradores que automatiza os processos operacionais de RH — onboarding, controle de documentos, ponto, férias, avaliações de desempenho e offboarding — integrando notificações via e-mail e Slack através do n8n.

## Funcionalidades

- **Onboarding automatizado** — formulário multi-step de admissão, coleta de documentos e checklist de integração
- **Gestão de documentos** — upload com drag & drop para Supabase Storage, organizado por colaborador
- **Controle de ponto** — registro de entrada/saída com cálculo automático de horas
- **Solicitações de férias** — fluxo de aprovação com notificação ao gestor
- **Avaliações de desempenho** — ciclos configuráveis com dashboard de resultados
- **Offboarding seguro** — checklist de desligamento com revogação automática de acessos
- **Dashboard de RH** — métricas em tempo real de headcount, onboarding e turnover
- **Automações via n8n** — e-mail de boas-vindas, provisionamento de conta Google Workspace e alertas no Slack

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js 16 (App Router) + TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Banco de dados | Supabase (PostgreSQL) |
| Autenticação | Supabase Auth |
| Storage | Supabase Storage |
| Automações | n8n (self-hosted) |
| Deploy | Vercel |

## Rodando localmente

**Pré-requisitos:** Node.js 18+, npm, Docker (para o n8n)

### 1. Clonar o repositório

```bash
git clone https://github.com/igorpolvora/hivemanager.git
cd hivemanager
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar variáveis de ambiente

Crie o arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
WEBHOOK_SECRET=sua-chave-secreta-aqui
```

> Obtenha a URL e a chave em **supabase.com → seu projeto → Settings → API**.

### 4. Configurar o banco de dados

Acesse o **SQL Editor** no painel do Supabase e execute o arquivo `supabase/schema.sql` disponível neste repositório. Ele cria todas as tabelas, relacionamentos e políticas de Row Level Security (RLS).

### 5. Subir o n8n localmente

```bash
docker run -it --rm --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

Acesse `http://localhost:5678`, crie sua conta e importe os workflows disponíveis em `n8n/workflows/`.

### 6. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000`.

## Deploy em produção

### Vercel (frontend)

1. Importe o repositório em [vercel.com](https://vercel.com)
2. Em **Settings → Environment Variables**, adicione `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `WEBHOOK_SECRET`
3. Deploy automático a cada push na branch `main`

### Railway (n8n)

1. Crie um novo serviço em [railway.app](https://railway.app)
2. Em **Deploy from Docker Image**, use `n8nio/n8n`
3. Configure as variáveis de ambiente:

```env
N8N_HOST=0.0.0.0
N8N_PORT=5678
N8N_PROTOCOL=https
WEBHOOK_URL=https://seu-dominio.railway.app
N8N_ENCRYPTION_KEY=chave-aleatoria-segura
```

4. Em **Networking**, exponha a porta `5678`
5. Em **Volumes**, monte `/home/node/.n8n` para persistência dos workflows

## Estrutura do projeto

```
hivemanager/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/          # Página de login
│   │   ├── dashboard/
│   │   │   ├── employees/      # Lista e cadastro de colaboradores
│   │   │   ├── leave-requests/ # Solicitações de férias
│   │   │   └── reports/        # Relatórios e métricas
│   │   └── api/
│   │       └── webhooks/       # Endpoints para o n8n
│   ├── components/             # Componentes reutilizáveis
│   ├── lib/                    # Cliente Supabase e utilitários
│   └── types/                  # Tipos TypeScript do banco
├── supabase/
│   └── schema.sql              # Schema completo com RLS
├── n8n/
│   └── workflows/              # Workflows exportados do n8n
└── README.md
```

## Variáveis de ambiente

| Variável | Descrição | Obrigatória |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase | Sim |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública do Supabase | Sim |
| `WEBHOOK_SECRET` | Chave de validação dos webhooks do n8n | Sim |

## Contribuindo

1. Fork o repositório
2. Crie uma branch: `git checkout -b feat/nome-da-feature`
3. Commit suas mudanças: `git commit -m 'feat: descrição clara'`
4. Push para a branch: `git push origin feat/nome-da-feature`
5. Abra um Pull Request

## Licença

MIT © [Igor Polvora](https://github.com/igorpolvora)
