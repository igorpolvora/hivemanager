# Scripts de Desenvolvimento e Deploy

Scripts úteis para desenvolvimento, testes e deployment.

## 📋 Disponíveis

### deploy-n8n-railway.sh
Script automatizado para preparar deploy do n8n no Railway.

**Uso:**
```bash
chmod +x scripts/deploy-n8n-railway.sh
./scripts/deploy-n8n-railway.sh
```

**O que faz:**
- ✅ Verifica pré-requisitos (git, openssl)
- ✅ Valida arquivos necessários
- ✅ Gera chaves de segurança
- ✅ Cria `.env.railway.local`
- ✅ Adiciona ao `.gitignore`
- ✅ Exibe próximos passos

**Nota:** O script gera variáveis sensíveis localmente. Não commita arquivo de configuração.

---

## 🔧 Como Usar

### Desenvolvimento Local com Docker

```bash
# Iniciar n8n localmente
docker-compose -f docker-compose.n8n.yml up -d

# Acessar
open http://localhost:5678

# Ver logs
docker-compose -f docker-compose.n8n.yml logs -f n8n

# Parar
docker-compose -f docker-compose.n8n.yml down
```

### Deploy Railway

```bash
# Preparar deployment
./scripts/deploy-n8n-railway.sh

# Seguir instruções na tela
# Depois: git push && configurar no Railway
```

---

## 🚀 Deploy em Produção

1. Copiar `.env.railway.example` para `.env.railway.local`
2. Preencher com valores reais
3. Executar `./scripts/deploy-n8n-railway.sh`
4. Fazer push ao GitHub
5. Acessar railway.app e conectar repositório

---

## 📚 Documentação

- [RAILWAY-DEPLOYMENT.md](../src/docs/RAILWAY-DEPLOYMENT.md) - Guia completo
- [railway.json](../railway.json) - Configuração do Railway
- [Dockerfile.n8n](../Dockerfile.n8n) - Docker image
- [.env.railway.example](../.env.railway.example) - Variáveis de exemplo
