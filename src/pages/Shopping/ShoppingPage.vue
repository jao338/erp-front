<template>
  <CardGeneric
    :label="$t('purchase', 2)"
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
          <InputMoney
            v-model="form.total"
            :label="t('total')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

          <InputDate
            v-model="form.criado_em"
            :label="t('createdAt')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />

          <InputDate
            v-model="form.atualizado_em"
            :label="t('updatedAt')"
            class="col-xl-3 col-lg-3 col-md-3 col-sm-12 col-xs-12"
          />
        </q-card-section>
        <q-card-actions class="col-12 justify-end q-mt-lg q-pa-none">
          <ButtonToggle
            v-model="shoppingViewMode"
            toggle-color="primary"
            unelevated
            :options="shoppingViewOptions"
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
        :view-mode="shoppingViewMode"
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
import { shoppingStore } from 'stores/shopping';
import { systemStore } from 'stores/system';

import CardGeneric from 'components/cards/CardGeneric.vue';
import ButtonGeneric from 'components/buttons/ButtonGeneric.vue';
import ButtonToggle from 'components/buttons/ButtonToggle.vue';
import DefaultTable from 'components/tables/DefaultTable.vue';
import InputMoney from '../../components/inputs/InputMoney.vue';
import InputDate from '../../components/inputs/InputDate.vue';

import useDialog from 'src/composables/useDialog';
import useHelpers from 'src/composables/useHelpers';
import useShoppingService from './Util/ShoppingService';
import useFormat from 'src/composables/useFormat';

import type { QTableColumn } from 'quasar';
import type { Shopping, ShoppingFilter } from './Util/ShoppingInterface';
import type { Pagination, RequestErrors, TableViewOption } from 'src/util/Interface';
import { LayoutMode } from 'src/util/Enums';

const { t } = useI18n();

const {
  toggleLoading,
  setPagination,
  getPagination,
} = useHelpers();
const { formatDate, formatSizes } = useFormat();
const { confirmDelete } = useDialog();
const { index, destroy } = useShoppingService('shopping');

const useShoppingStore = shoppingStore();
const useSystemStore = systemStore();
const { viewMode: shoppingViewMode } = storeToRefs(useShoppingStore);

const loadingSubmit = ref<boolean>(false);
const loadingData = ref<boolean>(false);
const formRef = ref<HTMLFormElement | null>(null);
const errors = ref<RequestErrors>({});
const rows = ref<Shopping[]>([]);
const pagination = ref<Pagination>(getPagination({ sortBy: 'id' }));
const form = ref<ShoppingFilter>({
  total: 0,
  criado_em: '',
  atualizado_em: '',
});

const shoppingViewOptions: TableViewOption[] = [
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
    name: 'total',
    field: 'total',
    label: t('total'),
    sortable: true,
    align: 'left',
    format: val => 'R$' + val
  },
  {
    name: 'fornecedor',
    field: 'fornecedor',
    label: t('supplier'),
    sortable: false,
    align: 'left',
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

async function edit(uuid_shopping: string): Promise<void> {
  useShoppingStore.setUuidShopping(uuid_shopping);
  await router.push({
    name: 'shopping-edit',
    params: { uuid_shopping: useShoppingStore.uuid_shopping },
  });
}

async function fetchData(): Promise<void> {
  try {
    toggleLoading(loadingData);

    const data = await index<Shopping>({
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
  } catch (error: any) {
    errors.value = error.response?.data.errors ?? {};
  }
  finally {
    toggleLoading(loadingData);
  }
}

function remove(uuid_shopping: string): void {
  confirmDelete().onOk(() => {
    void (async () => {
      toggleLoading(loadingData);
      try {
        await destroy(uuid_shopping);
      } finally {
        await fetchData();
        toggleLoading(loadingData);
      }
    })();
  });
}

defineOptions({
  name: 'ShoppingPage',
});

onMounted(async () => {
  useShoppingStore.resetUuidShopping();
  await searchData();
});

</script>
