# HR Automation Frontend

React + Vite + TypeScript frontend for HR Automation system.

## Como rodar

### 1. Instalar dependências

```bash
npm install
```

### 2. Iniciar servidor de desenvolvimento

```bash
npm run dev
```

O frontend ficará disponível em `http://localhost:3000`.

> **Nota**: A aplicação faz proxy para `http://localhost:8080/api`, então certifique-se que o backend Java está rodando.

### 3. Build para produção

```bash
npm run build
```

Isso vai gerar arquivos otimizados em `dist/`.

### 4. Preview da build

```bash
npm run preview
```

## Estrutura do Projeto

```
src/
├── pages/              # Componentes de página (Login, Register, Dashboard)
├── components/         # Componentes reutilizáveis (ProtectedRoute)
├── context/           # Context API (AuthContext)
├── styles/            # Estilos CSS
├── api.ts            # Serviço para chamadas de API
├── App.tsx           # Componente principal com rotas
├── main.tsx          # Entrada do React
└── index.css         # Estilos globais
```

## Autenticação

O aplicativo usa JWT para autenticação:

1. Usuário registra ou faz login em `/login` e `/register`
2. Backend retorna um JWT token
3. Token é armazenado em `localStorage`
4. Token é incluído em todas as chamadas de API no header `Authorization: Bearer <token>`
5. Rotas protegidas redirecionam para `/login` se não autenticado

## Endpoints da API

Todos os endpoints fazem proxy para `http://localhost:8080/api`:

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Fazer login

### Employees
- `GET /api/employees` - Listar todos
- `GET /api/employees/:id` - Obter por ID
- `POST /api/employees` - Criar novo
- `PUT /api/employees/:id` - Atualizar
- `DELETE /api/employees/:id` - Deletar

## Tecnologias

- **React 19** - UI library
- **Vite** - Build tool e dev server
- **TypeScript** - Type safety
- **React Router** - Roteamento
- **Axios** - HTTP client
- **CSS** - Estilos (sem framework externo)

## Variáveis de Ambiente

Crie um arquivo `.env.local`:

```
VITE_API_URL=http://localhost:8080/api
```

## Notas

- A aplicação assume que o backend Java está rodando em `http://localhost:8080`
- Se quiser mudar a URL da API, edite `src/api.ts`
- Tokens JWT expiram em 24 horas
- Fazer logout remove o token do localStorage
