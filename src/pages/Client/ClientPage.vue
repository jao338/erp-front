<template>
  <CardGeneric
    :label="$t('client')"
    class="client-data-card"
    :class="{ 'client-data-card--horizontal': useSystemStore.layoutMode === LayoutMode.HorizontalCards }"
  >
      <q-form
        ref="formRef"
        @submit.prevent="searchData()"
        class="row q-pa-md q-col-gutter-md"
      >
        <q-card-section class="row col-12 justify-start q-col-gutter-md">
          <InputText
            v-model="form.nome"
            data-cy="client-filter-name"
            :label="t('name')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

          <InputText
            v-model="form.email"
            data-cy="client-filter-email"
            :label="t('email')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

          <InputText
            v-model="form.telefone"
            data-cy="client-filter-phone"
            :label="t('phone')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

          <InputText
            v-model="form.cnpj"
            data-cy="client-filter-cnpj"
            :label="t('cnpj')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

          <InputText
            v-model="form.cpf"
            data-cy="client-filter-cpf"
            :label="t('cpf')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

        </q-card-section>
        <q-card-actions class="col-12 justify-end q-mt-lg q-pa-none">
          <ButtonToggle
            v-model="clientViewMode"
            toggle-color="primary"
            unelevated
            :options="clientViewOptions"
            class="client-view-toggle q-mr-sm"
          />
          <ButtonGeneric
            :loading="loadingData"
            data-cy="btn-filtrar"
            :label="$t('filter')"
            type="submit"
            color="primary"
            icon="search"
            class="button-rounded"
            :size="formatSizes('button')"
          />
        </q-card-actions>
      </q-form>
      <DefaultTable
        class="q-ma-md"
        v-model:pagination="pagination"
        :rows="rows"
        :columns="columns"
        :loading="loadingData"
        :view-mode="clientViewMode"
        @request="searchData"
      >
        <template #grid-actions="{ row, rowIndex }">
              <ButtonGeneric
                :data-cy="`btn-grid-edit-${rowIndex}`"
                @click="edit(row.uuid)"
                color="primary"
                icon="edit"
                flat
                dense
                round
              />
              <ButtonGeneric
                :data-cy="`btn-grid-remove-${rowIndex}`"
                @click="remove(row.uuid)"
                color="negative"
                icon="delete"
                flat
                dense
                round
              />
        </template>

        <template v-slot:body-cell-actions="scope">
          <q-td :props="scope" class="q-gutter-sm">
            <ButtonGeneric
              :data-cy="`btn-edit-${scope.rowIndex}`"
              @click="edit(scope.row.uuid)"
              color="primary"
              icon="edit"
              class="button-rounded"
              flat
              dense
              no-caps
            />
            <ButtonGeneric
              :data-cy="`btn-remove-${scope.rowIndex}`"
              @click="remove(scope.row.uuid)"
              color="negative"
              icon="delete"
              class="button-rounded"
              flat
              dense
              no-caps
            />
          </q-td>
        </template>
      </DefaultTable>
    </CardGeneric>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { clientStore } from 'stores/client';
import { systemStore } from 'stores/system';

import CardGeneric from 'components/cards/CardGeneric.vue';
import ButtonGeneric from 'components/buttons/ButtonGeneric.vue';
import ButtonToggle from 'components/buttons/ButtonToggle.vue';
import DefaultTable from 'components/tables/DefaultTable.vue';
import InputText from 'components/inputs/InputText.vue';

import useDialog from 'src/composables/useDialog';
import useHelpers from 'src/composables/useHelpers';
import useClientService from './Util/ClientService';
import useFormat from 'src/composables/useFormat';

import { type QTableColumn } from 'quasar';
import type { Client, ClientFilter } from './Util/ClientInterface';
import { LayoutMode } from 'src/util/Enums';
import type {
  ClientViewOption,
  Pagination,
  RequestErrors,
} from 'src/util/Interface';

const { t } = useI18n();

const {
  toggleLoading,
  setPagination,
  getPagination,
  getRequestErrors,
} = useHelpers();
const { formatDate, formatSizes, formatPhone, formatCPF, formatCNPJ } = useFormat();
const { confirmDelete } = useDialog();
const { index, destroy } = useClientService('clients');

const useClientStore = clientStore();
const useSystemStore = systemStore();
const { viewMode: clientViewMode } = storeToRefs(useClientStore);

const loadingData = ref<boolean>(false);
const formRef = ref<HTMLFormElement | null>(null);
const errors = ref<RequestErrors>({});
const rows = ref<Client[]>([]);
const pagination = ref<Pagination>(getPagination({ sortBy: 'id' }));
const form = ref<ClientFilter>({
  nome: '',
  email: '',
  cnpj: '',
  cpf: '',
  telefone: '',
});

const clientViewOptions: ClientViewOption[] = [
  { label: '', value: 'table', icon: 'table_rows' },
  { label: '', value: 'grid', icon: 'grid_view' },
];

const router = useRouter();

const columns: QTableColumn[] = [
  {
    name: 'nome',
    field: 'nome',
    label: t('name'),
    sortable: false,
    align: 'left',
  },
  {
    name: 'cpf',
    field: 'cpf',
    label: t('cpf'),
    sortable: false,
    align: 'left',
    format: val => formatCPF(val)
  },
  {
    name: 'cnpj',
    field: 'cnpj',
    label: t('cnpj'),
    sortable: false,
    align: 'left',
    format: val => formatCNPJ(val)
  },
  {
    name: 'email',
    field: 'email',
    label: t('email'),
    sortable: false,
    align: 'left',
  },
  {
    name: 'telefone',
    field: 'telefone',
    label: t('phone'),
    sortable: false,
    align: 'left',
    format: val => formatPhone(val)
  },
  {
    name: 'tipo',
    field: 'tipo',
    label: t('type'),
    sortable: false,
    align: 'left',
    format: val => t(val === 1 ? 'individual' : 'company')
  },
  {
    name: 'criado_em',
    field: 'criado_em',
    label: t('createdAt'),
    sortable: false,
    align: 'left',
    format: val => formatDate(val)
  },
  {
    name: 'atualizado_em',
    field: 'atualizado_em',
    label: t('updatedAt'),
    sortable: false,
    align: 'left',
    format: val => formatDate(val)
  },
  {
    name: 'actions',
    field: 'actions',
    label: t('actions'),
    align: 'center',
  },
];

async function searchData(props: { pagination?: Pagination } = {}): Promise<void> {
  setPagination(
    pagination.value,
    props.pagination?.page ?? 1,
    props.pagination?.rowsPerPage ?? 20,
    props.pagination?.rowsNumber ?? 0,
    props.pagination?.sortBy ?? 'id',
    props.pagination?.descending ?? false,
  );
  await fetchData();
}

async function fetchData(): Promise<void> {
  try {
    toggleLoading(loadingData);

    const data = await index<Client>({
      ...form.value,
      page: pagination.value.page,
      por_pagina: pagination.value.rowsPerPage,
      tipo_ordenacao: pagination.value.descending ? 'DESC' : 'ASC',
      campo_ordenacao: pagination.value.sortBy,
    });

    rows.value = data.data;

    setPagination(
      pagination.value,
      data.meta.current_page,
      data.meta.per_page,
      data.meta.total,
    );
  } catch (error: unknown) {
    errors.value = getRequestErrors(error);
  }
  finally {
    toggleLoading(loadingData);
  }
}

async function edit(uuid_client: string): Promise<void> {
  useClientStore.setUuidClient(uuid_client);
  await router.push({
    name: 'client-edit',
    params: { uuid_client: useClientStore.uuid_client },
  });
}

function remove(uuid_client: string): void {
  confirmDelete().onOk(() => {
    void (async () => {
      try {
        await destroy(uuid_client);
      } finally {
        await fetchData()
      }
    })();
  });
}

defineOptions({
  name: 'ClientPage',
});

onMounted(async () => {
  useClientStore.resetUuidClient();
  await searchData();
});

</script>

<style scoped>
.client-data-card--horizontal {
  border: 1px solid rgb(25 118 210 / 20%);
  border-radius: 6px;
  box-shadow: 0 2px 8px rgb(0 0 0 / 6%);
}

.client-data-card--horizontal :deep(.q-card__section.bg-primary) {
  background: transparent !important;
  border-bottom: 1px solid rgb(25 118 210 / 20%);
  color: inherit !important;
}

.client-view-toggle {
  border: 1px solid rgb(25 118 210 / 25%);
  border-radius: 6px;
}
</style>
