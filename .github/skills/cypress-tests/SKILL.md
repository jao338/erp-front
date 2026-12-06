---
name: cypress-tests
description: Cria e mantém testes end-to-end com Cypress no frontend ERP, reutilizando fixtures, commands customizados, tipagem, seletores data-cy e a organização de testes já existente no repositório.
---

# Skill: Criar testes Cypress

## Objetivo

Criar ou modificar testes E2E para o frontend `erp-front`, validando fluxos reais da aplicação com Cypress e seguindo os padrões existentes em `cypress/`.

Use esta skill quando a tarefa envolver criar testes Cypress, ampliar cobertura E2E ou ajustar specs, fixtures, commands ou tipos de teste.

## Regra principal: investigar antes de testar

Antes de escrever qualquer teste:

1. Leia `.github/copilot-instructions.md`.
2. Inspecione `cypress.config.ts`, `cypress/support/e2e.ts`, `cypress/support/commands.ts` e `cypress/support/cypress.d.ts`.
3. Localize specs existentes do domínio e use-os como referência.
4. Inspecione fixtures existentes e suas estruturas.
5. Confira a implementação da tela, seus atributos `data-cy`, rotas, Services e contratos da API para entender o fluxo.
6. Reutilize commands e fixtures existentes sempre que forem adequados.
7. Não invente comandos, aliases, seletores, endpoints, respostas ou comportamento de interface. Confirme tudo no repositório.

A estrutura real atual inclui:

```text
cypress/
  e2e/
    auth/
    suppliers/
  fixtures/
    errors/
    suppliers/
  support/
    commands.ts
    cypress.d.ts
    e2e.ts
```

Mantenha os testes organizados por domínio, seguindo a organização existente.

## Configuração e execução

O projeto utiliza Cypress 15 e TypeScript. A configuração atual:

- Usa `cypress.config.ts`.
- Define `baseUrl` como `http://localhost:9000`.
- Usa `specPattern: ['**/*.cy.{js,ts}']`.
- Habilita `testIsolation`.
- Define timeout padrão de comandos e respostas em 15 segundos.
- Carrega variáveis `CY_USER`, `CY_PASSWORD` e `CY_URL` do ambiente.
- Possui execução E2E via Docker Compose.

Não altere configuração global, timeouts, retries ou infraestrutura para contornar um teste mal escrito. Só faça isso quando a tarefa exigir e houver justificativa.

## Organização e nomenclatura

- Specs devem ficar em `cypress/e2e/<domain>/<feature>.cy.ts`.
- Fixtures devem ficar em `cypress/fixtures/<domain>/<fixture>.json`.
- Commands customizados ficam em `cypress/support/commands.ts`.
- Tipos de commands ficam em `cypress/support/cypress.d.ts`.
- O carregamento global fica em `cypress/support/e2e.ts`.
- Use TypeScript em novos testes: `.cy.ts`.
- Mantenha o padrão de nomes dos testes com `describe` e `it`, usando descrições `test_should_...` conforme as specs atuais.
- Prefira nomes de variáveis autoexplicativos e camelCase.
- Não crie arquivos fora dessas pastas sem necessidade comprovada.

## Reutilização dos commands customizados

Antes de usar comandos Cypress nativos repetidamente ou criar um command novo, confira o que já existe em `cypress/support/commands.ts` e sua declaração em `cypress/support/cypress.d.ts`.

Commands disponíveis atualmente:

| Command | Finalidade |
|---|---|
| `cy.login(username, password)` | Autentica e mantém sessão via `cy.session` |
| `cy.logout()` | Encerra sessão |
| `cy.selectByAttribute(field)` | Localiza elemento por `data-cy` e verifica visibilidade |
| `cy.getMenu()` | Aguarda menu e request associado |
| `cy.waitResponse(alias, status)` | Aguarda alias e valida status HTTP |
| `cy.assertResponseHasData(alias, status)` | Valida status e propriedade `data` não nula/vazia |
| `cy.assertResponsesHasData(aliases, status)` | Valida múltiplas respostas com dados |
| `cy.clickOkConfirmDelete()` | Confirma exclusão |
| `cy.checkIfFileExists(fileName)` | Verifica arquivo baixado |
| `cy.getDataList(route)` | Intercepta listagem e aguarda carregamento |
| `cy.navigateToMenu(path)` | Navega por uma sequência de seletores `data-cy` |
| `cy.returnIfResponseHasData(alias, status, dataField)` | Valida resposta e retorna se o campo possui dados |
| `cy.clickOnRow(value)` | Clica na linha indicada |
| `cy.fillForm(data)` | Preenche campos com base nas chaves de um objeto |

Exemplos de uso:

```ts
cy.login(Cypress.env('CY_USER'), Cypress.env('CY_PASSWORD'));
cy.selectByAttribute('supplier-name').type(supplierCreateData['supplier-name']);
cy.getDataList('api/suppliers');
cy.waitResponse('create', 201);
cy.clickOkConfirmDelete();
```

Regras importantes:

1. Não reimplemente login/logout nos specs: utilize `cy.login` e `cy.logout`.
2. Use `cy.selectByAttribute` para localizar elementos pelo `data-cy`.
3. Use `cy.waitResponse` para aguardar requests interceptados e validar status.
4. Use `cy.getDataList` para o fluxo de carregamento de listagens quando ele corresponder ao comportamento da tela.
5. Use `cy.fillForm` quando os campos e valores forem compatíveis com seu contrato (`Record<string, string>`).
6. Use os commands de confirmação, navegação e validação de resposta quando forem adequados.
7. Não crie um command duplicado com outro nome para uma funcionalidade já coberta.
8. Se um command existente não atender ao caso, não force seu uso: explique a limitação e proponha a menor extensão coerente.

### Atenção à tipagem dos commands existentes

A implementação atual de alguns commands usa `any` internamente, como `waitResponse`, `assertResponseHasData` e `returnIfResponseHasData`. Não copie esse padrão para novos testes ou commands.

- Não use `any` em specs, fixtures tipadas ou commands novos.
- Não adicione casts como `as any`.
- Para interceptações, utilize os tipos oficiais do Cypress e faça narrowing seguro do response body.
- Se a tarefa exigir corrigir a tipagem de um command existente, atualize sua implementação e sua declaração em `cypress.d.ts` de forma compatível, evitando alterações fora do escopo.
- Não afirme que os commands existentes são completamente type-safe sem verificar sua implementação atual.

## Fixtures: padrão obrigatório para dados de teste

Utilize fixtures para dados estáticos e reutilizáveis do cenário. Não espalhe valores de teste diretamente pelo spec quando eles puderem ficar organizados em fixture.

Exemplo real do projeto, `cypress/fixtures/suppliers/supplier.json`:

```json
{
  "create": {
    "supplier-name": "Fornecedor E2E",
    "supplier-email": "fornecedor.e2e@example.com",
    "supplier-phone": "11987654321",
    "supplier-type": "{downArrow}{enter}",
    "supplier-cnpj": "09101011000132"
  },
  "update": {
    "supplier-name": "Fornecedor E2E Editado",
    "supplier-email": "fornecedor.e2e.editado@example.com"
  }
}
```

Padrão de carregamento observado:

```ts
interface SupplierFixture {
  create: Record<string, string>;
  update: Record<string, string>;
}

let supplierCreateData: Record<string, string>;
let supplierUpdateData: Record<string, string>;

before(() => {
  cy.fixture('suppliers/supplier').then((fixture: SupplierFixture) => {
    supplierCreateData = fixture.create;
    supplierUpdateData = fixture.update;
  });
});
```

Ao criar uma fixture:

1. Crie-a em `cypress/fixtures/<domain>/`.
2. Separe dados por cenário/ação, como `create`, `update`, quando fizer sentido.
3. Defina uma interface/type para a estrutura carregada.
4. Tipar os dados de fixture com campos específicos sempre que possível. Prefira `interface SupplierFixture` e tipos de formulário específicos a `Record<string, string>` quando a estrutura for conhecida.
5. Não use `any` nem casts para acessar propriedades.
6. Não reutilize dados mutáveis entre testes de forma que a ordem de execução afete o resultado.
7. Não armazene credenciais reais em fixtures. Use `Cypress.env()` para credenciais e variáveis de ambiente.
8. Evite duplicar fixtures existentes; amplie uma fixture do domínio se isso mantiver clareza.

Para JSON com chaves contendo hífen, o acesso deve usar colchetes, por exemplo `supplierCreateData['supplier-name']`. Não converta as chaves silenciosamente se os testes existentes dependem do formato.

## Estrutura de um spec

Siga o padrão de organização por domínio e o ciclo de vida já adotado:

```ts
interface SupplierFixture {
  create: {
    'supplier-name': string;
    'supplier-email': string;
  };
  update: {
    'supplier-name': string;
    'supplier-email': string;
  };
}

describe('cypress/e2e/suppliers/suppliers.cy.ts', () => {
  const suppliersApiRoute = 'api/suppliers';
  let supplierCreateData: SupplierFixture['create'];
  let supplierUpdateData: SupplierFixture['update'];

  before(() => {
    cy.fixture<SupplierFixture>('suppliers/supplier').then((fixture) => {
      supplierCreateData = fixture.create;
      supplierUpdateData = fixture.update;
    });
  });

  beforeEach(() => {
    cy.login(Cypress.env('CY_USER'), Cypress.env('CY_PASSWORD'));
    cy.visit('/suppliers');
  });

  it('test_should_access_supplier_menu', () => {
    cy.selectByAttribute('page-title').should('be.visible');
  });
});
```

Adapte o exemplo à tela e aos tipos reais. Não copie o domínio Supplier em outros specs.

Diretrizes:

- Use `before` para carregar fixture estática compartilhada pelo spec, conforme o padrão atual.
- Use `beforeEach` para autenticar e visitar a página quando o cenário exigir usuário autenticado.
- Utilize `testIsolation` habilitado; não dependa de estado residual de outro teste.
- Use `cy.session` por meio do command de login existente.
- Adicione `after` com logout somente quando isso fizer sentido para o fluxo e respeitar a semântica do command existente. Não force logout em testes cujo cenário encerra ou invalida a sessão.
- Separe cenários por comportamento: acesso, listagem, criação, consulta, edição, exclusão, validações e erros relevantes.
- Cada teste deve verificar o resultado observável, não apenas clicar nos controles.
- Mantenha os testes independentes e executáveis isoladamente.

## Intercepts e validação da API

- Configure `cy.intercept()` antes da ação que dispara a requisição.
- Utilize aliases descritivos, como `listSuppliers`, `createSupplier`, `updateSupplier` e `deleteSupplier`.
- Aguarde a resposta por meio do command existente quando adequado.
- Valide status HTTP de acordo com o contrato real da API.
- Valide dados de resposta e também o efeito visível na interface.
- Não invente status (200, 201, 204 etc.): confira Services, backend, specs existentes ou documentação do endpoint.
- Evite interceptar a mesma requisição de maneira redundante.
- Não use `cy.wait(tempo)` como sincronização. Aguarde aliases, estados visíveis ou condições verificáveis.

## Seletores e data-cy

- Prefira `cy.selectByAttribute('nome-do-data-cy')`.
- O command atual espera o nome do atributo sem o prefixo `data-cy`.
- Para seletores adicionais, prefira `[data-cy="..."]`.
- Não use classes CSS, `nth-child`, índices de DOM, texto visual ou estrutura interna como seletor principal.
- Se faltar `data-cy`, verifique se a skill de criação de telas pode ser aplicada à implementação ou adicione o atributo semântico mínimo necessário no componente.
- Não crie atributos genéricos como `input1`, `button2` ou `test`.

## Internacionalização

Specs podem reutilizar as traduções reais do projeto, como observado em `cypress/e2e/suppliers/suppliers.cy.ts`:

```ts
import translations from '../../../src/i18n/index';

const supplierLabel = translations['pt-BR'].supplier.split(' | ')[0];
```

Antes de importar uma tradução, confira a estrutura e os tipos exportados por `src/i18n/index.ts`. Prefira as chaves existentes a strings de interface hardcoded. Não presuma que uma chave existe em todos os idiomas sem verificar.

## Tipagem TypeScript dos testes

- Novos specs devem ser `.cy.ts`.
- Declare interfaces/types para fixtures e payloads de teste.
- Tipar explicitamente dados de fixture e respostas quando necessário.
- Evite `any`, `as any`, non-null assertions e casts sem validação.
- Não use `Record<string, string>` se a estrutura é conhecida e pode ser expressa por interface específica.
- Não acesse propriedades de response body sem validar sua existência e tipo.
- Não altere `cypress.d.ts` se não estiver criando ou modificando commands.
- Ao criar um command, implemente-o em `commands.ts` e declare sua assinatura em `cypress.d.ts`; mantenha ambas sincronizadas.
- Use os tipos oficiais do Cypress em interceptações e callbacks.

## Dados e ambiente de teste

- Credenciais devem vir de `Cypress.env('CY_USER')` e `Cypress.env('CY_PASSWORD')`.
- URL deve respeitar `baseUrl`/variáveis de ambiente já configuradas.
- Não adicione credenciais a fixtures, specs ou commits.
- Não dependa de serviços externos não controlados.
- Não altere dados reais de produção.
- Não faça um teste depender de dados criados por outro teste.
- Use dados identificáveis e próprios do ambiente E2E.

## Execução

O README documenta a execução E2E por Docker Compose:

```bash
docker compose run --rm frontend-e2e-tests
```

Para executar Cypress diretamente, use os scripts/comandos já disponíveis no ambiente e confira a configuração. O script `npm test` atual é apenas um placeholder e não executa Cypress; não o apresente como comando de teste E2E.

Não afirme que os testes passaram sem executá-los. Se a execução não for possível por falta de ambiente, credenciais ou backend disponível, informe exatamente a limitação.

## Fluxo de execução da tarefa

1. Entenda o comportamento que precisa ser validado.
2. Leia instruções gerais, config, commands, declarações de tipos e specs semelhantes.
3. Inspecione a tela e os endpoints reais.
4. Identifique fixtures e commands que podem ser reutilizados.
5. Planeje os cenários relevantes, incluindo caminho feliz e falhas importantes.
6. Crie/atualize fixtures tipadas.
7. Implemente os specs com intercepts, seletores estáveis e asserts observáveis.
8. Crie ou altere commands apenas se necessário; mantenha `commands.ts` e `cypress.d.ts` sincronizados.
9. Revise o código em busca de `any`, casts, dados hardcoded, seletores frágeis, waits arbitrários e dependência entre testes.
10. Execute o spec ou a suíte aplicável quando possível.
11. Informe arquivos criados/alterados, cenários cobertos, comandos executados e limitações.

## Restrições

- Não usar `any` em código novo.
- Não duplicar commands existentes.
- Não espalhar massa de teste estática dentro dos specs quando fixture for apropriada.
- Não usar seletores frágeis.
- Não usar waits fixos para sincronização.
- Não inventar contratos de API ou comportamento da interface.
- Não armazenar credenciais em fixtures.
- Não alterar configurações globais para mascarar problemas do teste.
- Não deixar testes dependentes da ordem de execução.
