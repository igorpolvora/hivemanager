# HR Backend

Java backend for HR Automation using Spring Boot and PostgreSQL.

## Como rodar

### 1. Iniciar PostgreSQL local

No diretório `hr-automation`:

```bash
docker compose -f docker-compose.postgres.yml up -d
```

### 2. Executar backend

No diretório `hr-backend`:

```bash
./mvnw spring-boot:run
```

O backend ficará disponível em `http://localhost:8080`.

### 3. Endpoints disponíveis

#### Authentication (Sem proteção)
- `POST /api/auth/register` - Registrar novo usuário
  ```json
  {
    "email": "user@example.com",
    "password": "password",
    "fullName": "User Name"
  }
  ```
  Resposta: `{ token, email, fullName, userId, role }`

- `POST /api/auth/login` - Fazer login
  ```json
  {
    "email": "user@example.com",
    "password": "password"
  }
  ```
  Resposta: `{ token, email, fullName, userId, role }`

> **Nota**: Todos os endpoints abaixo requerem JWT token no header `Authorization: Bearer <token>`

#### Employees (Requer autenticação)
- `GET /api/employees`
- `GET /api/employees/{id}`
- `POST /api/employees`

#### Onboarding Checklist (Requer autenticação)
- `GET /api/onboarding-checklist`
- `GET /api/onboarding-checklist/{id}`
- `GET /api/onboarding-checklist/employee/{employeeId}` - Listar todos os items de um funcionário
- `POST /api/onboarding-checklist` - Criar novo item
- `PUT /api/onboarding-checklist/{id}` - Atualizar item (ex: marcar como completo)
- `DELETE /api/onboarding-checklist/{id}`

#### Documents (Requer autenticação)
- `GET /api/documents`
- `GET /api/documents/{id}`
- `GET /api/documents/employee/{employeeId}` - Listar todos os documentos de um funcionário
- `POST /api/documents` - Enviar novo documento
- `PUT /api/documents/{id}` - Atualizar documento (ex: marcar como verified)
- `DELETE /api/documents/{id}`

### 4. Autenticação JWT

1. Registre ou faça login usando endpoints em `Authentication`
2. Você receberá um token JWT na resposta
3. Para acessar endpoints protegidos, envie o token no header:
   ```
   Authorization: Bearer <seu_token_aqui>
   ```

### 5. Variáveis de ambiente

Você pode sobrescrever a conexão com PostgreSQL usando:

```bash
export DATABASE_URL=jdbc:postgresql://localhost:5432/hive_db
export DATABASE_USER=hive_user
export DATABASE_PASSWORD=hive_pass
export JWT_SECRET=your-super-secret-key-for-jwt-min-32-characters
export JWT_EXPIRATION=86400000
```

### 6. Observações

- O projeto usa `spring.jpa.hibernate.ddl-auto=update`
- O schema é criado automaticamente quando o backend inicia
- JWT tokens expira em 24 horas por padrão (configurável com JWT_EXPIRATION)
- Senhas são criptografadas com BCrypt
- Se você quiser usar o backend com o frontend atual, basta apontar as chamadas para `http://localhost:8080/api/...`
