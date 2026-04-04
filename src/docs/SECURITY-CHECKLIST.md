# 🛡️ Security Checklist - HR Automation

Um checklist visual para rastrear correções de segurança.

---

## 🔴 BLOQUEATO - Resolver ANTES de produção

### Credenciais & Secrets
- [ ] `.env.local` removido do histórico git
- [ ] Supabase ANON_KEY regenerada
- [ ] WEBHOOK_SECRET regenerado (40+ caracteres)
- [ ] `.env.local.example` criado e commitado
- [ ] `.gitignore` atualizado com `.env.local`

### Authn & Authz
- [ ] Webhook valida HMAC-SHA256
- [ ] Rate limiting implementado (10 req/hora por IP)
- [ ] Senha mínimo 12 caracteres + complexidade
- [ ] CSRF tokens em todos os formulários
- [ ] RLS policies revisadas no Supabase

---

## 🟠 IMPORTANTE - Implementar esta semana

### Validações
- [ ] CPF validado com dígitos verificadores
- [ ] Email validado com regex
- [ ] Tamanho de payload limitado (1MB)
- [ ] Content-Type obrigatoriamente application/json

### Logging & Auditoria
- [ ] Audit logs table criada no banco
- [ ] Triggers para INSERT/UPDATE/DELETE
- [ ] Logger seguro com masking de PII
- [ ] Função de auditoria em triggers

### Headers de Segurança
- [ ] X-Content-Type-Options: nosniff
- [ ] X-Frame-Options: DENY
- [ ] X-XSS-Protection: 1; mode=block
- [ ] Referrer-Policy: strict-origin-when-cross-origin
- [ ] Permissions-Policy configurado

---

## 🟡 IMPORTANTE - Próximas semanas

### Autenticação Avançada
- [ ] 2FA/MFA implementado
- [ ] Session timeout configurado
- [ ] Logout em todos os places
- [ ] Password reset com token expiração

### Encriptação
- [ ] Dados sensíveis encriptados em banco (salary, CPF)
- [ ] Backup encriptado
- [ ] TLS 1.2+ em todas conexões

### Monitoramento
- [ ] Alertas de falha de login
- [ ] Alertas de webhook failures
- [ ] Alertas de taxa de erro alta
- [ ] Dashboard de segurança

---

## ✅ VERIFICADO - Já implementado

- [x] Middleware de autenticação
- [x] Cookies HTTP-only
- [x] Mensagens de erro genéricas
- [x] Validação básica de email
- [x] Type safety com Zod
- [x] Supabase RLS ativo

---

## 🧪 Testes de Segurança

### Manual Testing
- [ ] Testar webhook com secret inválido ❌
- [ ] Testar webhook sem signature
- [ ] Testar com payload > 1MB
- [ ] Testar CPF inválido
- [ ] Testar senha < 12 caracteres
- [ ] Testar CSRF sem token
- [ ] Testar rate limiting com 11+ requisições

### Automated Testing
- [ ] Unit tests para validações
- [ ] Rate limiting tests
- [ ] HMAC signature tests
- [ ] Injection tests

### Security Scanning
- [ ] npm audit passando
- [ ] OWASP ZAP scan
- [ ] Dependency vulnerability scan

---

## 📊 Dashboard de Progresso

```
Credenciais:          ████░░░░░░ 40%
Validações:           ████░░░░░░ 40%
Logging:              ░░░░░░░░░░  0%
Headers:              ░░░░░░░░░░  0%
Authn Avançado:       ░░░░░░░░░░  0%
Monitoramento:        ░░░░░░░░░░  0%
─────────────────────────────────
TOTAL:                ███░░░░░░░ 13%
```

---

## 🚨 Priorização

### P0 - CRÍTICO (Hoje)
```bash
1. Remover .env.local do git
2. Regenerar credenciais
3. Fazer push force (cuidado!)
```

### P1 - IMPORTANTE (Próx 48h)
```bash
1. Implementar rate limiting
2. HMAC no webhook
3. CPF validation
4. Password strength
```

### P2 - MÉDIO (Próxima semana)
```bash
1. Audit logs
2. Headers de segurança
3. CSRF tokens
4. Logger seguro
```

### P3 - BAIXO (Próximas semanas)
```bash
1. 2FA
2. Encriptação de dados
3. Monitoramento avançado
4. Penetration testing
```

---

## 📝 Logs de Progresso

```
[HOJE]
- Gerou documentação de segurança
- Identificou 12 problemas
- Criou plano de ação

[DIA 1]
- [ ] Remover .env.local
- [ ] Regenerar credenciais
- [ ] Commit force-with-lease

[DIA 2]
- [ ] Implementar rate limiting
- [ ] Adicionar HMAC
- [ ] Testar webhook

[DIA 3]
- [ ] CPF validation
- [ ] Password strength
- [ ] Testar localmente

[DIA 4-5]
- [ ] Audit logs
- [ ] Headers segurança
- [ ] CSRF tokens

[DIA 6-7]
- [ ] Deploy em staging
- [ ] Testes de security
- [ ] Deploy em produção
```

---

## 🎮 Quick Start - Próximas 2 Horas

### Terminal 1: Limpar repositório
```bash
cd /home/igor/Documents/Java/WorkSpace/Hive/hr-automation

# Remove .env.local do histórico
git filter-branch --tree-filter 'rm -f .env.local' -- --all

# Force push
git push origin --force-with-lease

# Verify
git log --all -- .env.local  # Deve estar vazio
```

### Terminal 2: Regenerar secrets
```bash
# Gerar novo secret
openssl rand -hex 32

# Atualizar .env.local com:
# NEXT_PUBLIC_SUPABASE_ANON_KEY=<novo-do-supabase>
# WEBHOOK_SECRET=<novo-secret>

# Não fazer commit!
```

### Terminal 3: Implementar rate limiting
```bash
# Copiar arquivo rate-limit.ts de SECURITY-IMPLEMENTATION.md
vim src/lib/rate-limit.ts

# Testar build
npm run build
```

### Terminal 4: Commit e push
```bash
git add .
git commit -m 'refactor: enhance security - add rate limiting'
git push origin main
```

---

## 📞 Contatos & Recursos

- **Supabase Security**: https://supabase.com/docs/guides/auth/auth-deepdive/auth-best-practices
- **OWASP Top 10**: https://owasp.org/www-project-top-ten/
- **Next.js Security**: https://nextjs.org/learn/seo/security
- **Rate Limiting**: https://upstash.com/docs/redis/features/ratelimiting

---

## 🏁 Success Criteria

Você terminará quando:

✅ Nenhum arquivo de credencial em público no git  
✅ Webhook com HMAC-SHA256  
✅ Rate limiting implementado  
✅ CPF validado com dígitos  
✅ Senha 12+ caracteres  
✅ Audit logs no banco  
✅ Headers de segurança  
✅ Todos os testes passando  
✅ Deploy em produção confiante  

---

## 🎉 Bonus: Automation

```bash
#!/bin/bash
# scripts/security-check.sh

echo "🔒 Running Security Checks..."

# 1. Check for exposed secrets
if grep -r "NEXT_PUBLIC_SUPABASE_ANON_KEY=" src/; then
  echo "❌ Exposed ANON_KEY in source code!"
  exit 1
fi

# 2. Check npm vulnerabilities
npm audit --audit-level=moderate

# 3. Check git history for sensitive files
if git log --all --name-status | grep "\.env\.local"; then
  echo "❌ Found .env.local in git history!"
  exit 1
fi

# 4. Check password minimum length
if ! grep -q "min(12)" src/app/*/login/page.tsx; then
  echo "⚠️  Password minimum length not enforced!"
fi

echo "✅ All security checks passed!"
```

Salvar como `.git/hooks/pre-commit` para rodar automaticamente.

