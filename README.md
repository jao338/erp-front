# ERP Web

Aplicação web para gestão de produtos, fornecedores, clientes, compras e vendas. O frontend utiliza **Quasar Framework + Vue 3 + TypeScript**, com gerenciamento de estado por Pinia e navegação por Vue Router.

---
## 🧱 Stack

* Node.js
* Quasar Framework (Vite)
* Vue 3
* TypeScript
* Pinia
* Vue Router
* Docker + Docker Compose

---

## 🖥️ Telas e funcionalidades

Após a autenticação, a aplicação disponibiliza uma página inicial e módulos administrativos para:

* **Produtos**: consulta, filtros, cadastro e edição de produtos.
* **Fornecedores**: consulta, filtros, cadastro e edição de fornecedores.
* **Clientes**: consulta, filtros, cadastro e edição de clientes.
* **Compras**: consulta, cadastro e edição de compras.
* **Vendas**: consulta, cadastro e edição de vendas.

As telas de consulta oferecem visualização em tabela ou grade quando aplicável, além de ações para adicionar, editar e excluir registros. A interface também possui menu principal, breadcrumbs, seleção de idioma e alternância entre modo claro e escuro.

## 🧭 Rotas

As rotas de autenticação são públicas:

* `/login`: entrada na aplicação.
* `/register`: criação de uma conta.
* `/first-access`: fluxo de primeiro acesso.
* `/verify-code-access`: validação do código de acesso.

As demais rotas exigem autenticação e ficam organizadas sob o layout principal:

| Rota | Tela |
| --- | --- |
| `/` | Página inicial |
| `/products` | Lista de produtos |
| `/products/add` | Cadastro de produto |
| `/products/edit/:uuid_product` | Edição de produto |
| `/suppliers` | Lista de fornecedores |
| `/suppliers/add` | Cadastro de fornecedor |
| `/suppliers/edit/:uuid_supplier` | Edição de fornecedor |
| `/clients` | Lista de clientes |
| `/clients/add` | Cadastro de cliente |
| `/clients/edit/:uuid_client` | Edição de cliente |
| `/shoppings` | Lista de compras |
| `/shoppings/add` | Cadastro de compra |
| `/shoppings/edit/:uuid_shopping` | Edição de compra |
| `/sales` | Lista de vendas |
| `/sales/add` | Cadastro de venda |
| `/sales/edit/:uuid_sale` | Edição de venda |

O acesso às rotas protegidas é controlado pelo guard do Vue Router. Usuários não autenticados são direcionados para `/login`; rotas inexistentes exibem a tela de não encontrado.

---

## 🚀 Executando com Docker

Este projeto já está preparado para execução via Docker. **Não é necessário instalar Node.js ou dependências localmente**.

### Pré-requisitos

* Docker
* Docker Compose

### Subir o projeto

Na raiz do projeto, execute:

```bash
docker compose up -d --build
```

A aplicação estará disponível em:

```
http://localhost:9000
```

### Executar os testes E2E

Com o serviço `frontend` em execução, rode os testes E2E com o comando:

```bash
docker compose run --rm frontend-e2e-tests
```

### Parar o projeto

```bash
docker compose down
```

---

## 🛠️ Execução local (sem Docker)

### Instalar dependências

```bash
yarn
# ou
npm install
```

### Rodar em modo desenvolvimento

```bash
quasar dev
```

Acesse:

```
http://localhost:9000
```