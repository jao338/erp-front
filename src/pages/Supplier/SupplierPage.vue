<template>
  <CardGeneric
    :label="$t('supplier')"
    class="client-data-card"
    :class="{
      'client-data-card--horizontal': useSystemStore.layoutMode === LayoutMode.HorizontalCards,
      'shadow-2': useSystemStore.layoutMode === LayoutMode.HorizontalCards,
    }"
  >
      <q-form
        ref="formRef"
        @submit.prevent="searchData()"
        class="row q-pa-md q-col-gutter-md"
      >
        <q-card-section class="row col-12 justify-start q-col-gutter-md">
          <InputText
            v-model="form.nome"
            data-cy="supplier-filter-name"
            :label="t('name')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

          <InputText
            v-model="form.email"
            data-cy="supplier-filter-email"
            :label="t('email')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

          <InputText
            v-model="form.telefone"
            data-cy="supplier-filter-phone"
            :label="t('phone')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

          <InputText
            v-model="form.cnpj"
            data-cy="supplier-filter-cnpj"
            :label="t('cnpj')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

          <InputText
            v-model="form.cpf"
            data-cy="supplier-filter-cpf"
            :label="t('cpf')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

        </q-card-section>
        <q-card-actions class="col-12 justify-end q-mt-lg q-pa-none">
          <ButtonToggle
            v-model="supplierViewMode"
            toggle-color="primary"
            unelevated
            :options="supplierViewOptions"
            class="client-view-toggle q-card--bordered rounded-borders q-mr-sm"
          />
          <ButtonGeneric
            :loading="loadingSubmit"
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
        :view-mode="supplierViewMode"
        @request="searchData"
      >
        <template #grid-actions="{ row, rowIndex }">
          <ButtonGeneric
            :data-cy="`btn-grid-edit-${rowIndex}`"
            @click="edit(String(row.uuid))"
            color="primary"
            icon="edit"
            flat
            dense
            round
          />
          <ButtonGeneric
            :data-cy="`btn-grid-remove-${rowIndex}`"
            @click="remove(String(row.uuid))"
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
import { supplierStore } from 'stores/supplier';
import { systemStore } from 'stores/system';

import CardGeneric from 'components/cards/CardGeneric.vue';
import ButtonGeneric from 'components/buttons/ButtonGeneric.vue';
import ButtonToggle from 'components/buttons/ButtonToggle.vue';
import DefaultTable from 'components/tables/DefaultTable.vue';
import InputText from 'components/inputs/InputText.vue';

import useDialog from 'src/composables/useDialog';
import useHelpers from 'src/composables/useHelpers';
import useSupplierService from './Util/SupplierService';
import useFormat from 'src/composables/useFormat';

import { type QTableColumn } from 'quasar';
import type { Supplier, SupplierFilter } from './Util/SupplierInterface';
import { type Pagination, type RequestErrors, type TableViewOption } from 'src/util/Interface';
import { LayoutMode } from 'src/util/Enums';

const { t } = useI18n();

const {
  toggleLoading,
  setPagination,
  getPagination,
  getRequestErrors,
} = useHelpers();
const { formatDate, formatSizes, formatPhone, formatCPF, formatCNPJ } = useFormat();
const { confirmDelete } = useDialog();
const { index, destroy } = useSupplierService('suppliers');

const useSupplierStore = supplierStore();
const useSystemStore = systemStore();
const { viewMode: supplierViewMode } = storeToRefs(useSupplierStore);

const loadingSubmit = ref<boolean>(false);
const loadingData = ref<boolean>(false);
const formRef = ref<HTMLFormElement | null>(null);
const errors = ref<RequestErrors>({});
const rows = ref<Supplier[]>([]);
const pagination = ref<Pagination>(getPagination({ sortBy: 'id' }));
const form = ref<SupplierFilter>({
  nome: '',
  email: '',
  cnpj: '',
  cpf: '',
  telefone: '',
});

const supplierViewOptions: TableViewOption[] = [
  {
    label: '',
    value: 'table',
    icon: 'table_rows',
    attrs: { 'aria-label': t('tableView') },
  },
  {
    label: '',
    value: 'grid',
    icon: 'grid_view',
    attrs: { 'aria-label': t('gridView') },
  },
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

    const data = await index<Supplier>({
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

async function edit(uuid_supplier: string): Promise<void> {
  useSupplierStore.setUuidSupplier(uuid_supplier);
  await router.push({
    name: 'supplier-edit',
    params: { uuid_supplier: useSupplierStore.uuid_supplier },
  });
}

function remove(uuid_supplier: string): void {
  confirmDelete().onOk(() => {
    void (async () => {
      try {
        await destroy(uuid_supplier);
      } finally {
        await fetchData()
      }
    })();
  });
}

defineOptions({
  name: 'SupplierPage',
});

onMounted(async () => {
  useSupplierStore.resetUuidSupplier();
  await searchData();
});

</script>
