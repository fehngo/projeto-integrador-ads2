# Mesa Solidária — Sistema de Gestão de Doações

Projeto Integrador Extensionista — Análise e Desenvolvimento de Sistemas (ADS).

## 1. Sobre o projeto

O Mesa Solidária é um sistema web desenvolvido para auxiliar uma organização não governamental (ONG) no gerenciamento de doações de alimentos e distribuição de cestas básicas para famílias em situação de vulnerabilidade social.

O sistema centraliza o cadastro de famílias, o controle de alimentos, o registro de recebimentos de doações e o histórico de entregas.

## 2. Tecnologias utilizadas

- **Frontend:** HTML, CSS, JavaScript e Vite Plus.
- **Backend:** Node.js e Express.
- **Banco de dados:** MariaDB.
- **Autenticação:** JWT (JSON Web Token).
- **Criptografia de senhas:** bcryptjs.
- **Versionamento:** Git e GitHub.

## 3. Funcionalidades

- Cadastro e consulta de famílias.
- Cadastro e consulta de alimentos.
- Registro de recebimentos de doações.
- Registro de entregas de cestas básicas.
- Consulta do histórico de entregas.
- Autenticação de usuários com e-mail e senha.
- Proteção das rotas da API por meio de tokens JWT.

## 4. Requisitos para execução

- Node.js.
- PNPM 12.25.1.
- XAMPP com Apache e MySQL/MariaDB.
- Navegador atualizado.

## 5. Instalação e configuração

### 5.1. Clonar o repositório

```bash
git clone https://github.com/fehngo/projeto-integrador-ads2.git
cd projeto-integrador-ads2
```

### 5.2. Instalar as dependências

```bash
pnpm install
```

### 5.3. Configurar o banco de dados

1. Iniciar o MySQL/MariaDB pelo XAMPP.
2. Acessar o phpMyAdmin.
3. Criar o banco de dados `mesa_solidaria`.
4. Importar o arquivo `database/schema.sql`.
5. Importar o arquivo `database/seed.sql`.

### 5.4. Configurar as variáveis de ambiente

Criar uma cópia do arquivo `.env.example` com o nome `.env`.

Configurar os dados de conexão com o MariaDB e definir um segredo JWT longo, aleatório e exclusivo.

Exemplo de configuração:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=mesa_solidaria

JWT_SECRET=seu_segredo_aleatorio
JWT_EXPIRES_IN=8h
```

**Importante:** não compartilhar nem enviar o arquivo `.env` ao GitHub. O segredo JWT deve permanecer privado.

## 6. Executar o projeto

O projeto utiliza dois processos: frontend e backend.

### 6.1. Iniciar a API

Em um terminal, executar:

```bash
pnpm run api
```

A API ficará disponível em:

`http://localhost:3000`

### 6.2. Iniciar o frontend

Em outro terminal, executar:

```bash
pnpm run dev
```

O endereço de acesso será informado pelo Vite Plus no terminal, normalmente:

`http://localhost:5173`

## 7. Acesso ao sistema

Credenciais de demonstração:

- **E-mail:** voluntario@exemplo.com
- **Senha:** conectadoa123

## 8. Rotas da API

| Método   | Rota              | Descrição                                               |
| -------- | ----------------- | ------------------------------------------------------- |
| GET      | /api/health       | Verifica o funcionamento da API e a conexão com o banco |
| POST     | /api/auth/login   | Realiza a autenticação                                  |
| GET/POST | /api/familias     | Consulta e cadastra famílias                            |
| GET/POST | /api/alimentos    | Consulta e cadastra alimentos                           |
| GET/POST | /api/recebimentos | Consulta e registra recebimentos                        |
| GET/POST | /api/entregas     | Consulta e registra entregas                            |

As rotas de negócio exigem um token JWT válido no cabeçalho Authorization, utilizando o formato Bearer.

## 9. Estrutura do projeto

```text
projeto-integrador-ads2/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── server/
│   ├── routes/
│   ├── auth.js
│   ├── db.js
│   ├── gerar-hash.js
│   └── index.js
├── src/
├── public/
├── .env.example
├── .gitignore
├── package.json
└── vite.config.ts
```

## 10. Segurança

- Senhas armazenadas utilizando hash bcrypt.
- Autenticação por JWT.
- Proteção das rotas da API por middleware de autenticação.
- Variáveis de ambiente utilizadas para configurações sensíveis.
- Arquivo `.env` excluído do versionamento.

## 11. Banco de dados e backup

O esquema do banco de dados está disponível em `database/schema.sql`, e os dados iniciais estão em `database/seed.sql`.

Recomenda-se realizar backups periódicos do banco de dados MariaDB e testar a restauração em um banco separado antes de utilizar o backup em produção.

## 12. Repositório

GitHub: https://github.com/fehngo/projeto-integrador-ads2

---

**Projeto Integrador Extensionista — ADS**  
**Mesa Solidária**
