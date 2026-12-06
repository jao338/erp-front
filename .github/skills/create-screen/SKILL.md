---
name: create-screen
description: Cria ou modifica telas e fluxos de interface no frontend ERP com Vue 3, TypeScript e Quasar, seguindo a arquitetura, nomenclatura, tipagem forte, componentes reutilizáveis e padrões de UX já existentes no repositório.
---

# Skill: Criar telas do ERP Frontend

## Objetivo

Implementar telas, páginas e fluxos de interface no repositório `erp-front`, mantendo consistência com a arquitetura e os padrões reais do projeto.

Esta skill deve ser usada quando a tarefa envolver criar uma nova tela, página, formulário, listagem, modal ou fluxo visual, ou modificar significativamente uma tela existente.

## Regra principal: investigar antes de implementar

Antes de escrever código:

1. Leia `.github/copilot-instructions.md` e respeite suas regras.
2. Inspecione a estrutura de `src/` e identifique a localização correta da funcionalidade.
3. Encontre uma tela existente do mesmo tipo ou domínio semelhante e use-a como referência.
4. Inspecione os componentes reutilizáveis disponíveis em `src/components/`.
5. Verifique os composables, Services, interfaces, stores, rotas e traduções já existentes que se relacionem com a tarefa.
6. Confira como páginas semelhantes tratam carregamento, erros, formulários, paginação, filtros, navegação e permissões.
7. Não presuma que um componente, tipo, endpoint, chave de tradução ou função existe: confirme no código.

Não replique cegamente eventuais inconsistências de telas antigas. Use os padrões documentados e as implementações atuais mais consistentes. Se houver conflito entre este documento e o código/configuração do projeto, explique a divergência antes de introduzir uma convenção nova.

## Stack e arquitetura

O projeto utiliza:

- Vue 3 com Composition API e `<script setup lang="ts">`.
- TypeScript.
- Quasar Framework.
- Vite.
- Vue Router.
- Pinia.
- Axios por meio da infraestrutura centralizada.
- Vue I18n com `pt-BR` e `en-US`.
- Composables e Services por domínio.

Respeite o fluxo arquitetural existente:

```text
Page
  -> Componentes / Composables / Services
  -> Axios centralizado
  -> API Laravel
```

A Page coordena a tela. Componentes reutilizáveis ficam em `src/components/`. Lógica compartilhável e com responsabilidade clara pode ficar em composables. Comunicação HTTP deve respeitar os Services e a infraestrutura já adotados pelo domínio.

Não crie uma arquitetura paralela, novas camadas ou abstrações genéricas sem necessidade. Não mova responsabilidades entre camadas apenas por preferência.

## Localização e nomenclatura de arquivos

- Páginas devem seguir a organização por domínio em `src/pages/<Domain>/`.
- Arquivos Vue devem utilizar PascalCase, por exemplo `ProductPage.vue`, `ProductForm.vue` e `ProductLayout.vue`.
- Componentes reutilizáveis devem ficar em `src/components/`, organizados por categoria/responsabilidade.
- Interfaces e Services específicos do domínio devem seguir a organização já utilizada pelo domínio, observando exemplos como `src/pages/Product/Util/ProductInterface.ts` e `ProductService.ts`.
- Antes de criar uma pasta ou arquivo, compare com pelo menos um domínio existente.

Não invente uma nova estrutura de diretórios se uma convenção adequada já existir.

## TypeScript: tipagem forte obrigatória

É proibido introduzir `any` em código novo.

Não use `any`:
- Em variáveis, parâmetros ou retornos.
- Em respostas HTTP.
- Em eventos.
- Em props ou emits.
- Em callbacks de componentes.
- Em tratamento de erros.
- Em casts para silenciar o compilador.

Não use `as any`, nem casts desnecessários para contornar erros de tipagem.

Diretrizes:

1. Reutilize tipos e interfaces existentes.
2. Se o tipo realmente não existir, crie uma interface ou type no local coerente com o domínio.
3. Tipar explicitamente respostas Axios com os tipos reais da API.
4. Tipar parâmetros e retornos de funções quando isso melhorar a clareza e a segurança.
5. Tipar refs, formulários, listas, paginação, colunas e estados que não sejam inferidos com precisão.
6. Para erros, utilize os tipos já existentes no projeto, como `RequestErrors`, ou faça narrowing seguro a partir de `unknown`.
7. Não use `unknown` como substituto preguiçoso de um tipo conhecido. Quando a origem for realmente desconhecida, valide/narrow o valor antes de acessá-lo.
8. Não invente propriedades de payload. Confira interfaces, Services e contratos reais da API.

Exemplo de estado tipado:

```ts
interface ProductForm {
  name: string;
  salePrice: number;
  amount: number;
}

const productFormRef = ref<ProductForm>({
  name: '',
  salePrice: 0,
  amount: 0,
});
```

O exemplo é ilustrativo: adapte os campos aos contratos reais do domínio.

## Nomenclatura

Use camelCase para variáveis, funções, parâmetros e propriedades JavaScript/TypeScript, respeitando PascalCase para componentes e tipos quando essa for a convenção existente.

Os nomes devem ser autoexplicativos e específicos. Prefira nomes claros e completos a abreviações ou nomes genéricos.

Evite nomes como:

```ts
const data = ...;
const value = ...;
const result = ...;
const item = ...;
const temp = ...;
function handleData() {}
function process() {}
```

Prefira nomes que indiquem intenção e conteúdo, como:

```ts
const productsRef = ...;
const selectedSupplier = ...;
const productResponse = ...;
const validationErrors = ...;
function submitProductForm() {}
function resetProductFilters() {}
function calculateProductSubtotal() {}
```

Regras específicas já estabelecidas no projeto:

- Prefira `const`; use `let` somente quando houver reatribuição. Nunca use `var`.
- Refs devem terminar com `Ref`, por exemplo `productsRef`, `loadingProductsRef` e `productFormRef`.
- Variáveis criadas com `computed` devem terminar com `Computed`, por exemplo `totalProductsComputed`.
- Composables devem começar com `use`.
- Funções que realizam requisições HTTP via Axios devem começar com `fetch`, como `fetchProducts` e `fetchProductDetails`.
- Funções devem expressar a ação e o domínio, sem nomes vagos como `handle`, `execute` ou `doSomething`.

Não renomeie identificadores existentes fora do escopo da tarefa sem necessidade.

## Vue 3 e componentes

- Use Composition API e `<script setup lang="ts">`.
- Não use Options API em código novo.
- Mantenha a estrutura do Single File Component consistente com os arquivos existentes.
- Separe template, script e style; não crie `<style>` se não houver CSS customizado necessário.
- Mantenha templates legíveis e evite expressões complexas diretamente no template.
- Use `computed` para valores derivados, sem efeitos colaterais.
- Não use `watch` como primeira opção: avalie computed, eventos, funções explícitas, `v-model` e lifecycle hooks.
- Use Pinia somente para estado realmente global/compartilhado. Estado temporário de formulário deve permanecer local quando adequado.
- Tipar props e emits com as APIs tipadas do Vue.
- Não adicionar lógica de negócio pertencente ao backend.

## Reutilização e Quasar

Antes de criar qualquer componente, procure alternativas existentes. O projeto já possui componentes reutilizáveis, entre eles:

- Inputs: `InputText`, `InputPassword`, `InputSelect`, `InputDate`, `InputDateTime`, `InputMoney`, `InputCheckbox`, `InputRadio`, `InputFile`, `InputUpload`, `InputUploader`, `InputOtp`.
- Tabelas: `DefaultTable`, `ExpandTable`, `Pagination`.
- Ações e estrutura: `ButtonGeneric`, `Modal`, `Loading`, `Breadcrumb`, `DefaultStepper`, `Tabs`, `ExpansionItem`.

A lista não é garantia de que todo componente atende a qualquer caso: abra sua implementação e confira props, eventos e comportamento antes de utilizá-lo.

Priorize componentes e recursos nativos do Quasar, como `QForm`, `QInput`, `QSelect`, `QDialog`, `QCard`, `QTable`, `QBanner` e classes utilitárias de grid, espaçamento e alinhamento.

Evite:
- Criar componentes duplicados.
- CSS inline para layout quando há classes Quasar equivalentes.
- Valores fixos de estilo sem necessidade.
- Abstrações genéricas que escondam a intenção.
- Componentes excessivamente grandes sem avaliar responsabilidades separáveis.

CSS customizado é permitido quando os recursos do Quasar não atenderem à necessidade. Prefira `<style scoped>`.

## Formulários, validação e estados

- Utilize `QForm` quando apropriado.
- O estado do formulário deve ter interface/type explícito; não use `ref({})`.
- Reutilize inputs e validadores do projeto.
- Mantenha estados de carregamento separados por operação quando houver operações independentes.
- Trate erros conforme os mecanismos já existentes; não duplique interceptors ou notificações globais.
- Não esconda erros silenciosamente.
- Validações no frontend melhoram a experiência, mas não substituem a validação da API.
- Respeite contratos reais, códigos de status e comportamento dos Services existentes.

## API e Services

- Utilize a instância Axios centralizada e Services/composables já existentes.
- Não crie uma nova instância Axios dentro da tela.
- Não faça chamadas HTTP diretamente no componente quando o domínio já encapsula essas chamadas em Service.
- Não invente endpoints, métodos, parâmetros ou payloads: verifique as rotas e o Service correspondente.
- Mantenha Services finos, focados na comunicação com a API.
- Evite requisições duplicadas e chamadas de API dentro de loops.
- Não duplique regras de negócio do backend.

## Rotas e navegação

- Respeite `src/router/` e os nomes de rota existentes.
- Confira `meta`, guards, parâmetros e navegação de telas equivalentes.
- Prefira Vue Router (`router.push` / `router.replace`) para navegação interna.
- Não use `window.location` para navegação interna da SPA.
- Não replique autenticação ou autorização já centralizada.

## Internacionalização

- Textos apresentados ao usuário devem utilizar Vue I18n quando forem traduzíveis.
- Reutilize chaves existentes em `src/i18n/`.
- Se for necessário criar novas chaves, mantenha a estrutura e adicione traduções nos idiomas suportados pelo projeto (`pt-BR` e `en-US`).
- Não adicione textos fixos no template quando já houver chave adequada.
- Não invente chaves antes de verificar os arquivos de tradução.

## Cypress e data-cy

Toda entrada ou elemento interativo novo que precise ser localizado em testes deve possuir `data-cy` semântico, estável e único dentro do contexto da tela.

Exemplos:

```vue
<InputText
  v-model="productFormRef.name"
  data-cy="product-name"
/>

<ButtonGeneric
  data-cy="product-submit"
  @click="submitProductForm"
/>
```

Prefira nomes relacionados ao domínio e à ação, como `product-name`, `product-sale-price`, `shopping-supplier` e `login-submit`.

Não use índices, nomes genéricos ou seletores dependentes de classes CSS, texto visual ou estrutura interna do Quasar. Confira os seletores e commands existentes no Cypress antes de definir novos atributos.

## Responsividade e acessibilidade

- Priorize o grid e breakpoints do Quasar.
- Considere desktop, tablet e mobile.
- Use labels apropriados, foco visível, navegação por teclado e semântica adequada.
- Prefira botões e componentes semânticos a elementos genéricos clicáveis.
- Utilize `aria-*` quando necessário.

## Segurança e qualidade

- Nunca inclua credenciais, tokens ou segredos no código.
- Não registre dados sensíveis em logs.
- Remova logs temporários.
- Não desabilite regras do ESLint sem justificativa concreta.
- Não introduza dependências sem necessidade e sem verificar o que já está instalado.

## Fluxo de execução da tarefa

1. Entenda os requisitos e identifique dúvidas que impedem uma implementação correta. Faça perguntas objetivas apenas quando necessário.
2. Inspecione uma tela equivalente e seus componentes/Services/interfaces/traduções.
3. Apresente brevemente a estrutura de arquivos que pretende criar ou alterar quando a tarefa envolver vários arquivos.
4. Implemente a tela seguindo os padrões encontrados.
5. Inclua `data-cy` nos elementos interativos relevantes.
6. Atualize traduções e rotas somente quando a funcionalidade exigir.
7. Revise o diff procurando `any`, casts desnecessários, nomes genéricos, computed/ref sem sufixos, strings sem i18n, componentes duplicados e seletores instáveis.
8. Execute verificações disponíveis, como lint e build, quando possível. Não afirme que executou comandos que não foram executados.
9. Informe arquivos criados/alterados, decisões relevantes, verificações executadas e pendências.

## Restrições

- Não reescreva módulos inteiros quando a tarefa exigir apenas uma tela ou fluxo.
- Não faça refatorações fora do escopo.
- Não altere contratos da API por conveniência do frontend.
- Não invente dados, regras de negócio, rotas, componentes ou traduções.
- Não use `any`.
- Não finalize com código incompleto, placeholders ou comentários do tipo TODO para partes essenciais.
