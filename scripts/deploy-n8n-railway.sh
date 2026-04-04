#!/bin/bash

# 🚀 Script para Deploy n8n no Railway
# Uso: ./scripts/deploy-n8n-railway.sh

set -e

echo "╔════════════════════════════════════════════════════════╗"
echo "║   Deploy n8n no Railway - HR Automation                ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Funções helper
print_section() {
    echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}► $1${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Verificar pré-requisitos
print_section "Verificando Pré-requisitos"

if ! command -v git &> /dev/null; then
    print_error "git não encontrado. Instale em: https://git-scm.com/"
    exit 1
fi
print_success "Git encontrado"

if ! command -v openssl &> /dev/null; then
    print_error "openssl não encontrado"
    exit 1
fi
print_success "OpenSSL encontrado"

# Verificar se é repositório git
if [ ! -d .git ]; then
    print_error "Não está em um repositório git"
    exit 1
fi
print_success "Repositório git encontrado"

# Verificar se tem arquivos necessários
print_section "Verificando Arquivos Necessários"

files=("railway.json" "Dockerfile.n8n" ".env.railway.example")
for file in "${files[@]}"; do
    if [ ! -f "$file" ]; then
        print_error "Arquivo $file não encontrado"
        exit 1
    fi
    print_success "Arquivo $file encontrado"
done

# Gerar chaves de segurança
print_section "Gerando Chaves de Segurança"

echo ""
echo "Será criado um arquivo .env.railway.local com variáveis sensíveis"
print_warning ".env.railway.local será adicionado ao .gitignore"
echo ""

# Gerar chaves
N8N_ENCRYPTION_KEY=$(openssl rand -hex 32)
WEBHOOK_SECRET=$(openssl rand -hex 32)

print_success "N8N_ENCRYPTION_KEY gerada"
print_success "WEBHOOK_SECRET gerada"

# Criar .env.railway.local
print_section "Criando .env.railway.local"

cat > .env.railway.local << EOF
# Gerado automaticamente em $(date)
# NÃO COMMITAR ESTE ARQUIVO!

# Core
N8N_PROTOCOL=https
N8N_PORT=3000
GENERIC_TIMEZONE=America/Sao_Paulo
TZ=America/Sao_Paulo
NODE_ENV=production

# Database
DB_TYPE=sqlite
DB_SQLITE_DATABASE=/data/database.sqlite

# Encryption
N8N_ENCRYPTION_KEY=$N8N_ENCRYPTION_KEY

# Security
N8N_USER_MANAGEMENT_DISABLED=false
N8N_LOG_LEVEL=warn
N8N_METRICS=true

# HR Automation Integration
HR_AUTOMATION_WEBHOOK_SECRET=$WEBHOOK_SECRET

# ⚠️ Preencha estas variáveis antes de fazer deploy:
N8N_HOST=seu-projeto-abcdef.railway.app
WEBHOOK_URL=https://seu-projeto-abcdef.railway.app/webhook
HR_AUTOMATION_WEBHOOK_URL=https://seu-dominio-hr.vercel.app/api/webhooks/new-employee
EOF

print_success ".env.railway.local criado"

# Adicionar ao .gitignore
if ! grep -q ".env.railway.local" .gitignore 2>/dev/null; then
    echo ".env.railway.local" >> .gitignore
    print_success ".env.railway.local adicionado ao .gitignore"
else
    print_success ".env.railway.local já estava no .gitignore"
fi

# Instruções finais
print_section "Próximos Passos"

echo ""
echo "1️⃣  Editar .env.railway.local:"
echo "   nano .env.railway.local"
echo "   # Preencher: N8N_HOST, WEBHOOK_URL, HR_AUTOMATION_WEBHOOK_URL"
echo ""

echo "2️⃣  Fazer commit:"
echo "   git add railway.json Dockerfile.n8n .gitignore"
echo "   git commit -m 'feat: add n8n Railway deployment'"
echo "   git push origin main"
echo ""

echo "3️⃣  Acessar Railway:"
echo "   https://railway.app"
echo ""

echo "4️⃣  Conectar repositório:"
echo "   • New Project → Deploy from GitHub"
echo "   • Selecionar: igorpolvora/hivemanager"
echo ""

echo "5️⃣  Adicionar Variáveis de Ambiente:"
echo "   No Dashboard do Railway → Variables:"
echo ""

cat .env.railway.local | grep -v "^#" | grep -v "^$" | while read line; do
    key=$(echo $line | cut -d'=' -f1)
    value=$(echo $line | cut -d'=' -f2)
    if [ -z "$value" ] || [ "$value" = "seu-projeto-abcdef.railway.app" ]; then
        echo "   $key = [EDITAR COM SEU VALOR]"
    else
        echo "   $key = $value"
    fi
done

echo ""
echo "6️⃣  Deploy:"
echo "   No Dashboard → Deploy"
echo "   Aguarde ~5-10 minutos"
echo ""

echo "7️⃣  Acessar n8n:"
echo "   https://seu-projeto-abcdef.railway.app"
echo ""

# Mostrar credenciais geradas
print_section "Credenciais Geradas (Salvas em .env.railway.local)"

echo ""
echo "N8N_ENCRYPTION_KEY:"
echo "   $N8N_ENCRYPTION_KEY"
echo ""
echo "WEBHOOK_SECRET:"
echo "   $WEBHOOK_SECRET"
echo ""

print_warning "Guarde estas credenciais com segurança!"
print_warning "Se perder: regenere com 'openssl rand -hex 32'"
echo ""

# Oferecer para abrir editor
read -p "Deseja editar .env.railway.local agora? (s/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Ss]$ ]]; then
    ${EDITOR:-nano} .env.railway.local
fi

print_section "Pronto para Deploy! 🚀"

echo ""
echo "Resumo:"
echo "  ✅ Arquivos verificados"
echo "  ✅ Chaves de segurança geradas"
echo "  ✅ .env.railway.local criado"
echo "  ✅ .gitignore atualizado"
echo ""
echo "Documentação: src/docs/RAILWAY-DEPLOYMENT.md"
echo ""
print_success "Próxima etapa: Acessar https://railway.app e conectar repositório"
