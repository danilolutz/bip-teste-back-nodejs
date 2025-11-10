
# 🧠 Desafio Técnico — Desenvolvedor Backend de Aplicações (Node.js)

O que foi solicitado:

## 🎯 Objetivo do Desafio
Desenvolver uma **API RESTful** em **Node.js (ECMAScript 6+)** com **Express** e **MongoDB**, aplicando boas práticas de **arquitetura, clean code, segurança, performance e DevOps**.


## 🧩 Contexto
Criar um sistema de **gestão de contas e transações financeiras**, incluindo cadastro de clientes, contas e transações. 
Implemente autenticação JWT, Docker, testes automatizados e pipeline CI/CD no GitHub Actions.

---

O que eu realizei:


## ⚙️ Execução

1. Copie o `.env.example` para `.env` e ajuste as variáveis de ambiente:
    ```bash
    cp .env.example .env
    ```

2. Instale as dependências:
    ```bash
    npm install
    ```

3. Suba os serviços com Docker:
    ```bash
    docker-compose up -d
    ```

4. Rode a API em modo desenvolvimento:
    ```bash
    npm run start:dev
    ```

5. Execute a suíte completa de qualidade:
    ```bash
    npm run lint
    npm test
    ```

> A aplicação expõe os endpoints sob `http://localhost:3000/api`.

## 🧱 Arquitetura

- Resolvi usar uma abordagem mais funcional do que orientada a objetos para manter o projeto menor e mais enxuto.
- `src/server.js` inicializa a aplicação.
- `src/app.js` configura middlewares, rotas e o handler de erros.
- Módulos de domínio seguem pastas próprias (`accounts`, `customers`, `transactions`, `auth`) contendo `model`, `service` e `routes`. A minha ideia foi criar modularizado para possíveis reaproveitamentos.
- Helpers e middlewares reutilizáveis estão em `src/lib`, `src/config`, `src/middleware` e `src/database`.
- As rotas aplicam validação com Joi, tratam autenticação JWT e delegam regras de negócio para os services.

## 🔐 Autenticação & Segurança

- Registro de clientes com hashing de senha (com `bcryptjs`).
- Login retorna JWT assinado (configurei para 1 hora de expiração).
- `authMiddleware` protege rotas sensíveis validando o token.

## 💳 Fluxos Implementados

- Cadastro de clientes (`POST /api/customers`).
- Login (`POST /api/auth/login`).
- CRUD básico de contas (`POST/GET /api/accounts`).
- Movimentações financeiras: depósito, saque e transferência.
- Listagem de transações por conta.
- Resumo financeiro com agregações MongoDB (`GET /api/accounts/:id/summary`) calculando totais por tipo e fluxo líquido em um período informado.

## 🧪 Testes Automatizados

- Integração (Jest + Supertest + mongodb-memory-server) em `__tests__/accounts.e2e.test.js`.
- Unidade dos serviços financeiros em `__tests__/transactions.service.test.js`.
- Unidade do middleware JWT em `__tests__/auth.middleware.test.js`.

Execute com:
```bash
npm test
```

## 🚀 CI/CD

O workflow `.github/workflows/ci.yml` roda no GitHub Actions e executa:
1. `npm install`
2. `npm run lint`
3. `npm test` (com `NODE_OPTIONS=--experimental-vm-modules`)

## 🐳 Docker

- `docker-compose.yml` sobe MongoDB e a API em modo produção, usando o arquivo `Dockerfile`, costuma ser o recomendado para pipelines.
- `Dockerfile` gera uma imagem leve em Node 20 Alpine.

## 🔍 Referências de API

| Método | Caminho | Descrição |
|--------|---------|-----------|
| POST | `/api/customers` | Cria um cliente |
| POST | `/api/auth/login` | Autentica e retorna JWT |
| GET | `/api/customers/me` | Perfil autenticado |
| POST | `/api/accounts` | Cria conta para o usuário |
| GET | `/api/accounts` | Lista contas do usuário |
| GET | `/api/accounts/:id` | Detalha conta |
| POST | `/api/accounts/:id/deposit` | Depósito |
| POST | `/api/accounts/:id/withdraw` | Saque |
| POST | `/api/accounts/:id/transfer` | Transferência entre contas |
| GET | `/api/accounts/:id/transactions` | Lista transações recentes |
| GET | `/api/accounts/:id/summary` | Resumo agregado (Mongo Aggregation) |
| GET | `/api/transactions/account/:id` | Lista transações por conta |

Usar o header `Authorization: Bearer <token>` para autenticar as rotas.

No modo de desenvolvimento acesse a documentação em `http://localhost:3000/docs` (gerada dinamicamente via swagger-jsdoc). Também é possível importar a coleção Postman `docs/financial-accounts-api.postman_collection.json` e preencher as variáveis `baseUrl`, `authToken`, `accountId` e `destinationAccountId`

---

Feito por [Danilo Lutz](https://github.com/danilolutz)