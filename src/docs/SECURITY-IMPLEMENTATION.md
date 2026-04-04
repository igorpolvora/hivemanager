# Security Implementation Guide

Guia prático para implementar correções de segurança no projeto.

---

## 1. Atualizar Validação de CPF

**Arquivo**: `src/types/database.ts` (adicionar função de validação)

```typescript
// Adicionar no início do arquivo
export const validateCPF = (cpf: string): boolean => {
  // Remove caracteres especiais
  const clean = cpf.replace(/\D/g, '');
  
  // Verifica comprimento
  if (clean.length !== 11) return false;
  
  // Verifica se não são todos iguais
  if (/^(\d)\1{10}$/.test(clean)) return false;
  
  // Calcula primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(clean.charAt(i)) * (10 - i);
  }
  let remainder = sum % 11;
  let digit1 = remainder < 2 ? 0 : 11 - remainder;
  
  // Calcula segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(clean.charAt(i)) * (11 - i);
  }
  remainder = sum % 11;
  let digit2 = remainder < 2 ? 0 : 11 - remainder;
  
  // Verifica se dígitos correspondem
  return (
    digit1 === parseInt(clean.charAt(9)) &&
    digit2 === parseInt(clean.charAt(10))
  );
};
```

---

## 2. Aumentar Requisitos de Senha

**Arquivo**: `src/app/(auth)/login/page.tsx`

Substituir:
```typescript
const loginSchema = z.object({
  email: z.string().min(1, "Informe o email").email("Email inválido"),
  password: z.string()
    .min(12, "Senha deve ter pelo menos 12 caracteres")
    .regex(/[A-Z]/, "Deve conter pelo menos uma letra maiúscula")
    .regex(/[a-z]/, "Deve conter pelo menos uma letra minúscula")
    .regex(/[0-9]/, "Deve conter pelo menos um número")
    .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, "Deve conter um caractere especial"),
});
```

---

## 3. Implementar Rate Limiting

**Novo arquivo**: `src/lib/rate-limit.ts`

```typescript
import { headers } from 'next/headers';

interface RateLimitStore {
  [key: string]: { count: number; resetTime: number };
}

const store: RateLimitStore = {};

export async function checkRateLimit(
  identifier: string,
  limit: number = 10,
  windowMs: number = 3600000 // 1 hour
): Promise<{ success: boolean; remaining: number }> {
  const now = Date.now();
  const key = identifier;
  
  if (!store[key]) {
    store[key] = { count: 1, resetTime: now + windowMs };
    return { success: true, remaining: limit - 1 };
  }
  
  if (now > store[key].resetTime) {
    store[key] = { count: 1, resetTime: now + windowMs };
    return { success: true, remaining: limit - 1 };
  }
  
  store[key].count++;
  const remaining = Math.max(0, limit - store[key].count);
  
  return {
    success: store[key].count <= limit,
    remaining,
  };
}

export async function getClientIp(): Promise<string> {
  const headersList = await headers();
  return headersList.get('x-forwarded-for')?.split(',')[0].trim() 
    || headersList.get('x-real-ip')
    || 'unknown';
}
```

---

## 4. Atualizar Webhook com HMAC

**Arquivo**: `src/app/api/webhooks/new-employee/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import crypto from 'crypto';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

interface NewEmployeeWebhookData {
  employee_id: string;
  full_name: string;
  email: string;
  role: string;
  manager_email: string;
}

function verifySignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const hash = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(hash),
    Buffer.from(signature)
  );
}

export async function POST(request: NextRequest) {
  try {
    // 1. Validar IP (rate limiting)
    const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
    const { success, remaining } = await checkRateLimit(clientIp, 10, 3600000);
    
    if (!success) {
      return NextResponse.json(
        { error: "Too many requests" },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Limit': '10',
            'X-RateLimit-Remaining': '0',
            'Retry-After': '3600',
          }
        }
      );
    }
    
    // 2. Validar Content-Type
    const contentType = request.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      return NextResponse.json(
        { error: "Content-Type must be application/json" },
        { status: 400 }
      );
    }
    
    // 3. Validar tamanho do payload (máximo 1MB)
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 1024 * 1024) {
      return NextResponse.json(
        { error: "Payload too large" },
        { status: 413 }
      );
    }
    
    // 4. Obter e validar assinatura HMAC
    const payload = await request.text();
    const signature = request.headers.get('x-webhook-signature');
    
    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature" },
        { status: 401 }
      );
    }
    
    const secret = process.env.WEBHOOK_SECRET!;
    if (!verifySignature(payload, signature, secret)) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }
    
    // 5. Parse e validar JSON
    let body: NewEmployeeWebhookData;
    try {
      body = JSON.parse(payload);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON" },
        { status: 400 }
      );
    }
    
    // 6. Validar campos obrigatórios
    const requiredFields = ["employee_id", "full_name", "email", "role", "manager_email"];
    const missingFields = requiredFields.filter(
      field => !body[field as keyof NewEmployeeWebhookData]
    );
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: "Missing required fields", fields: missingFields },
        { status: 400 }
      );
    }
    
    // 7. Validar formato de emails
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email) || !emailRegex.test(body.manager_email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }
    
    // 8. Validar UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(body.employee_id)) {
      return NextResponse.json(
        { error: "Invalid employee_id format" },
        { status: 400 }
      );
    }
    
    // 9. Log seguro (sem dados sensíveis)
    const maskEmail = (email: string) => {
      const [local, domain] = email.split('@');
      return `${local.substring(0, 2)}***@${domain}`;
    };
    
    console.log('[WEBHOOK] New employee processed', {
      employee_id: body.employee_id,
      email: maskEmail(body.email),
      timestamp: new Date().toISOString(),
      ip: clientIp,
      rateLimit: { remaining },
    });
    
    // 10. Response com headers de segurança
    const response = NextResponse.json(
      {
        success: true,
        employee_id: body.employee_id,
        message: "New employee webhook processed successfully",
      },
      { 
        status: 200,
        headers: {
          'X-RateLimit-Limit': '10',
          'X-RateLimit-Remaining': String(remaining - 1),
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
        }
      }
    );
    
    return response;
    
  } catch (error) {
    console.error('[WEBHOOK] Processing error:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: "Method not allowed" },
    { status: 405 }
  );
}
```

---

## 5. Criar Logger Seguro

**Novo arquivo**: `src/lib/secure-logger.ts`

```typescript
interface LogContext {
  userId?: string;
  action: string;
  resource?: string;
  status: 'success' | 'error' | 'warning';
  ip?: string;
  userAgent?: string;
  data?: Record<string, any>;
}

function maskSensitiveData(obj: Record<string, any>): Record<string, any> {
  const masks = ['password', 'email', 'cpf', 'phone', 'token', 'secret'];
  const result = { ...obj };
  
  Object.keys(result).forEach(key => {
    if (masks.some(mask => key.toLowerCase().includes(mask))) {
      if (typeof result[key] === 'string') {
        result[key] = result[key].substring(0, 3) + '***';
      } else {
        result[key] = '***';
      }
    }
  });
  
  return result;
}

export function logSecure(context: LogContext) {
  const timestamp = new Date().toISOString();
  const sanitizedData = context.data ? maskSensitiveData(context.data) : undefined;
  
  const logEntry = {
    timestamp,
    action: context.action,
    resource: context.resource,
    status: context.status,
    ip: context.ip,
    userId: context.userId ? context.userId.substring(0, 8) + '***' : undefined,
    userAgent: context.userAgent?.substring(0, 50),
    data: sanitizedData,
  };
  
  console.log(JSON.stringify(logEntry));
}

export function logError(error: Error, context: Omit<LogContext, 'status'>) {
  logSecure({
    ...context,
    status: 'error',
    data: {
      message: error.message,
      stack: error.stack?.split('\n').slice(0, 3).join('\n'),
    },
  });
}
```

---

## 6. Configurar Headers de Segurança

**Novo arquivo**: `src/app/layout.tsx` (adicionar headers)

```typescript
import type { Metadata } from "next";
import { headers } from "next/headers";

export const metadata: Metadata = {
  title: "HR Automation",
};

export async function generateStaticParams() {
  return [];
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = headers();
  
  // Headers de segurança já configurados no Next.js, 
  // mas você pode adicionar headers.tsx para mais controle:
  
  return (
    <html lang="pt-BR">
      <head>
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta httpEquiv="Content-Security-Policy" 
          content="default-src 'self'; script-src 'self' 'unsafe-inline' vercel.live; style-src 'self' 'unsafe-inline'" 
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

**Melhor: criar `src/app/layout.ts` para headers**

```typescript
// src/app/layout.ts
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'HR Automation',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
```

**E em `next.config.ts`, adicionar headers:**

```typescript
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "geolocation=(), microphone=(), camera=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
```

---

## 7. Adicionar Auditoria ao Banco

```sql
-- Tabela de auditoria
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  user_id UUID REFERENCES auth.users(id),
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_audit_logs_table_name ON public.audit_logs(table_name);
CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- Ativar RLS
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Política: apenas admin pode ver logs
CREATE POLICY "Admin can view audit logs"
  ON public.audit_logs
  FOR SELECT
  USING (
    (SELECT COUNT(*) FROM auth.users WHERE id = auth.uid() 
     AND (raw_user_meta_data->>'role' = 'admin')) > 0
  );

-- Função para registrar auditoria
CREATE OR REPLACE FUNCTION public.audit_log_trigger()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.audit_logs (
    table_name,
    record_id,
    action,
    user_id,
    old_values,
    new_values
  ) VALUES (
    TG_TABLE_NAME,
    NEW.id,
    TG_OP,
    auth.uid(),
    CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD) ELSE NULL END,
    row_to_json(NEW)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers para auditoria
CREATE TRIGGER audit_employees_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.employees
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_log_trigger();
```

---

## 8. Variáveis de Ambiente Seguras

**Criar `.env.local` com valores reais (LOCAL ONLY):**

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=seu-anon-key

# Webhook
WEBHOOK_SECRET=gere-um-secret-aleatorio-aqui-com-openssl
```

**Criar `.env.local.example` para repositório:**

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=seu-anon-key-publico

# Webhook
WEBHOOK_SECRET=seu-webhook-secret-aleatorio
```

**Certifique-se que `.gitignore` tem:**

```
.env.local
.env.*.local
```

---

## 9. Testar o Webhook Seguro

```bash
#!/bin/bash

# Gerar chave para assinatura
SECRET="seu-webhook-secret-aqui"
ENDPOINT="http://localhost:3000/api/webhooks/new-employee"

# Payload
PAYLOAD='{
  "employee_id": "550e8400-e29b-41d4-a716-446655440000",
  "full_name": "João Silva",
  "email": "joao@empresa.com",
  "role": "Desenvolvedor",
  "manager_email": "manager@empresa.com"
}'

# Gerar assinatura HMAC
SIGNATURE=$(echo -n "$PAYLOAD" | openssl dgst -sha256 -hmac "$SECRET" -hex | awk '{print $2}')

# Fazer requisição
curl -X POST "$ENDPOINT" \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Signature: $SIGNATURE" \
  -d "$PAYLOAD"
```

---

## 🎯 Próximos Passos

1. ✅ Implementar validações de CPF
2. ✅ Aumentar requisitos de senha
3. ✅ Adicionar rate limiting
4. ✅ Melhorar webhook com HMAC
5. ✅ Implementar logger seguro
6. ✅ Adicionar headers de segurança
7. ✅ Configurar auditoria no banco
8. ✅ Testar tudo localmente
9. ✅ Rever no Staging
10. ✅ Deploy em Produção

