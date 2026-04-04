# Revisão de Segurança - HR Automation

**Data**: Abril 2026  
**Status**: ⚠️ **CRÍTICO - Requer Ações Imediatas**

---

## 🔴 Problemas Críticos

### 1. **Credenciais Expostas no Repositório**

#### ❌ Problema
- `.env.local` está commitado no repositório
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (credencial pública) está visível no GitHub
- Qualquer pessoa com acesso ao repositório pode usar essas credenciais

#### Archivos Afetados
- `.env.local`
- `.gitignore` (configurado corretamente, mas arquivo foi commitado antes)

#### ✅ Solução Imediata
```bash
# 1. Remover arquivo do histórico git
git rm --cached .env.local
git commit -m 'refactor: remove .env.local from repository'

# 2. Regenerar credenciais no Supabase
# - Gerar nova API key anon no Supabase console
# - Gerar novo webhook secret

# 3. Usar .env.local.example ao invés
echo "NEXT_PUBLIC_SUPABASE_URL=your-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key-here
WEBHOOK_SECRET=your-secret-here" > .env.local.example

# 4. Confirmar que .gitignore deixará ignorar:
echo ".env.local" >> .gitignore
```

#### 🔐 Práticas Recomendadas
- ✅ Commitar apenas `.env.local.example`
- ✅ Usar secrets no GitHub Actions
- ✅ Usar variáveis de ambiente em produção (Vercel, AWS, etc)

---

### 2. **Webhook Secret Fraco**

#### ❌ Problema
```
WEBHOOK_SECRET=your-webhook-secret-here-change-in-production
```
- Valor padrão/placeholder ainda está em uso
- Webhook pode ser acionado por qualquer pessoa que conheça a URL

#### ✅ Solução
```bash
# Gerar secret criptograficamente seguro
openssl rand -hex 32
# Exemplo: a7f8e3b9c2d4f1a6e8c9b2d4f1a6e8c9b2d4f1a6e8c9b2d4f1a6e8c9b2d4f

# Atualizar .env.local
WEBHOOK_SECRET=a7f8e3b9c2d4f1a6e8c9b2d4f1a6e8c9b2d4f1a6e8c9b2d4f1a6e8c9b2d4f
```

#### Validação no Webhook
```typescript
// ✅ Código atual está correto
const webhookSecret = request.headers.get("x-webhook-secret");
const expectedSecret = process.env.WEBHOOK_SECRET;

if (!webhookSecret || webhookSecret !== expectedSecret) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
```

**Recomendação**: Usar HMAC-SHA256 para assinatura mais robusta
```typescript
import crypto from 'crypto';

const signature = req.headers.get('x-webhook-signature');
const hash = crypto
  .createHmac('sha256', process.env.WEBHOOK_SECRET!)
  .update(JSON.stringify(body))
  .digest('hex');

if (hash !== signature) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
```

---

### 3. **Falta de Rate Limiting no Webhook**

#### ❌ Problema
- Sem proteção contra brute force
- Sem limite de requisições por IP
- Vulnerável a ataques de negação de serviço (DoS)

#### ✅ Solução - Implementar Rate Limiting

```typescript
// src/lib/rate-limit.ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '1 h'), // 10 requisições por hora
});

export async function checkRateLimit(identifier: string) {
  const { success } = await ratelimit.limit(identifier);
  return success;
}
```

```typescript
// src/app/api/webhooks/new-employee/route.ts
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || 'anonymous';
  
  if (!(await checkRateLimit(ip))) {
    return NextResponse.json(
      { error: "Rate limit exceeded" },
      { status: 429 }
    );
  }
  
  // ... resto do código
}
```

---

## 🟠 Problemas Altos

### 4. **Falta de Validação de Entrada - CPF**

#### ❌ Problema
```typescript
cpf: z.string().min(11, "CPF deve ter 11 dígitos").max(11, "CPF deve ter 11 dígitos"),
```
- Apenas verifica comprimento
- Não valida formato CPF (números apenas)
- Não valida dígitos verificadores

#### ✅ Solução
```typescript
const validateCPF = (cpf: string) => {
  // Remove caracteres especiais
  const cleanCPF = cpf.replace(/\D/g, '');
  
  // Verifica se tem 11 dígitos
  if (cleanCPF.length !== 11) return false;
  
  // Verifica se não são todos iguais
  if (/^(\d)\1{10}$/.test(cleanCPF)) return false;
  
  // Calcula dígito verificador (simplificado)
  let sum = 0;
  let remainder;
  
  for (let i = 1; i <= 9; i++) {
    sum += parseInt(cleanCPF.substring(i - 1, i), 10) * (11 - i);
  }
  
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleanCPF.substring(9, 10), 10)) return false;
  
  sum = 0;
  for (let i = 1; i <= 10; i++) {
    sum += parseInt(cleanCPF.substring(i - 1, i), 10) * (12 - i);
  }
  
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleanCPF.substring(10, 11), 10)) return false;
  
  return true;
};

const formSchema = z.object({
  cpf: z.string()
    .min(11, "CPF deve ter 11 dígitos")
    .refine(validateCPF, "CPF inválido"),
  // ...
});
```

---

### 5. **Força de Senha Fraca (Mínimo 6 caracteres)**

#### ❌ Problema
```typescript
password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
```
- Mínimo muito baixo (OWASP recomenda 12+)
- Sem requisitos de complexidade
- Supabase Auth permite passwords fracas

#### ✅ Solução
```typescript
const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string()
    .min(12, "Senha deve ter pelo menos 12 caracteres")
    .regex(/[A-Z]/, "Deve conter letra maiúscula")
    .regex(/[a-z]/, "Deve conter letra minúscula")
    .regex(/[0-9]/, "Deve conter números")
    .regex(/[^A-Za-z0-9]/, "Deve conter caracteres especiais"),
});
```

---

### 6. **Sem Proteção CSRF em Formulários**

#### ❌ Problema
- Formulários sem token CSRF
- Requisições PUT/DELETE/POST vulneráveis a CSRF

#### ✅ Solução - Usar `next/csrf-protection`

```typescript
// src/lib/csrf.ts
import { csrf } from 'next/csrf';

export const getCsrfToken = () => {
  return csrf.token();
};

export const verifyCsrfToken = (token: string) => {
  return csrf.verify(token);
};
```

```typescript
// src/app/dashboard/employees/new/page.tsx
import { getCsrfToken } from '@/lib/csrf';

export default function NewEmployeePage() {
  const csrfToken = getCsrfToken();
  
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input type="hidden" name="_csrf" value={csrfToken} />
      {/* resto do formulário */}
    </form>
  );
}
```

---

### 7. **Sem Logs de Auditoria**

#### ❌ Problema
- Sem registro de quem criou/modificou dados
- Sem timestamps en alterações
- Impossível rastrear responsabilidades

#### ✅ Solução - Adicionar Audit Log

```sql
-- Criar tabela de auditoria
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
  user_id UUID NOT NULL REFERENCES auth.users(id),
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices
CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_table_name ON public.audit_logs(table_name);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at);

-- Ativar RLS
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Política: apenas admin pode ver logs
CREATE POLICY "Admin can view audit logs"
  ON public.audit_logs
  FOR SELECT
  USING (auth.uid() IN (SELECT id FROM auth.users WHERE (raw_user_meta_data->>'role') = 'admin'));
```

---

### 8. **Sem Validação de Headers - Content-Type**

#### ❌ Problema
- Webhook aceita qualquer Content-Type
- Sem validação de tamanho payload
- Sem proteção contra XML bomb

#### ✅ Solução
```typescript
export async function POST(request: NextRequest) {
  // Validar Content-Type
  const contentType = request.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    return NextResponse.json(
      { error: "Content-Type must be application/json" },
      { status: 400 }
    );
  }
  
  // Validar tamanho payload (máximo 1MB)
  const contentLength = request.headers.get('content-length');
  if (contentLength && parseInt(contentLength) > 1024 * 1024) {
    return NextResponse.json(
      { error: "Payload too large" },
      { status: 413 }
    );
  }
  
  try {
    const body = await request.json();
    // ... resto do código
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400 }
    );
  }
}
```

---

## 🟡 Problemas Médios

### 9. **Dados Sensíveis em Logs**

#### ❌ Problema
```typescript
console.log("New employee webhook received:", {
  employee_id: body.employee_id,
  full_name: body.full_name,
  email: body.email,  // ⚠️ PII (Personally Identifiable Information)
  manager_email: body.manager_email,  // ⚠️ PII
  timestamp: new Date().toISOString(),
});
```

#### ✅ Solução
```typescript
// src/lib/logger.ts
export function logSecure(data: Record<string, any>) {
  const sanitized = {
    ...data,
    email: maskEmail(data.email),
    full_name: maskName(data.full_name),
    manager_email: maskEmail(data.manager_email),
  };
  console.log(sanitized);
}

const maskEmail = (email: string) => {
  const [local, domain] = email.split('@');
  return `${local.substring(0, 2)}***@${domain}`;
};

const maskName = (name: string) => {
  const parts = name.split(' ');
  return parts.map((part, i) => i === 0 ? part : '***').join(' ');
};
```

---

### 10. **Sem Documentação de Segurança**

#### ❌ Problema
- Sem política de senha
- Sem processo de rotação de secrets
- Sem plano de resposta a incidentes

---

## 🟢 Problemas Baixos

### 11. **Mensagens de Erro Genéricas (Bom!)**

#### ✅ Bem Implementado
```typescript
setErrorMessage("Não foi possível entrar. Verifique seu email e senha.");
```
- Não revela se email existe ou não
- Protege contra enumeração de usuários

---

### 12. **Middleware de Autenticação (Bom!)**

#### ✅ Bem Implementado
- Middleware protege rotas `/dashboard`
- Sessões gerenciadas pelo Supabase
- Cookies HTTP-only

---

## 📋 Checklist de Segurança para Produção

- [ ] Regenerar todas as credenciais
- [ ] Remover `.env.local` do histórico git
- [ ] Implementar rate limiting
- [ ] Adicionar CSRF tokens
- [ ] Validar CPF correctamente
- [ ] Aumentar requisitos de senha
- [ ] Implementar audit logs
- [ ] Adicionar validação de Content-Type
- [ ] Criptografar dados sensíveis em banco
- [ ] Configurar HTTPS/TLS
- [ ] Configurar CORS corretamente
- [ ] Implementar WAF (Web Application Firewall)
- [ ] Realizar penetration testing
- [ ] Configurar alertas de segurança
- [ ] Implementar 2FA/MFA
- [ ] Realizar backup encriptado
- [ ] Documentar política de segurança

---

## 🚨 Ações Imediatas (Hoje)

1. **Regenerar credenciais Supabase**
   - Ir para https://supabase.com/dashboard
   - Project Settings > API
   - Generate new keys

2. **Remover arquivo do histórico**
   ```bash
   git log --all --full-history -- .env.local
   git filter-branch --tree-filter 'rm -f .env.local' -- --all
   git push --force-with-lease
   ```

3. **Criar `.env.local.example`**
   ```bash
   echo "NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   WEBHOOK_SECRET=" > .env.local.example
   ```

4. **Gerar novo webhook secret**
   ```bash
   openssl rand -hex 32
   ```

---

## 📚 Referências

- [OWASP Top 10 2024](https://owasp.org/www-project-top-ten/)
- [Supabase Security Best Practices](https://supabase.com/docs/guides/auth/auth-deepdive/auth-best-practices)
- [Next.js Security](https://nextjs.org/learn/seo/security)
- [NIST Password Guidelines](https://pages.nist.gov/800-63-3/sp800-63b.html)

