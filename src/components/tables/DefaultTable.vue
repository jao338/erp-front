<template>
  <q-table
    class="no-shadow"
    :class="{
      'table-index': $q.screen.gt.sm,
      'text-grey-1': $q.dark.isActive,
      'text-grey-9': !$q.dark.isActive,
    }"
    color="primary"
    :rows="props.rows"
    :columns="props.columns"
    :loading="props.loading"
    :row-key="props.rowKey"
    :grid="props.viewMode === 'grid'"
    :card-container-class="props.viewMode === 'grid' ? 'default-table-grid-container' : undefined"
    :hide-pagination="hidePagination"
    :rows-per-page-options="hidePagination ? [0] : [5, 10, 20, 100, 500, 1000]"
    :table-header-class="$q.dark.isActive ? 'table-dark' : 'table-light'"
    binary-state-sort
  >
    <template v-if="props.viewMode === 'grid'" #item="{ row, rowIndex }">
      <q-card class="default-table-grid-card">
        <q-card-section class="default-table-grid-card__body">
          <div
            v-for="column in gridColumns"
            :key="column.name"
            class="default-table-grid-card__field"
            :class="{ 'default-table-grid-card__title': column.name === titleColumn?.name }"
          >
            <span v-if="column.name !== titleColumn?.name" class="text-caption text-grey-7">
              {{ column.label }}
            </span>
            <span class="default-table-grid-card__value">
              {{ getColumnValue(column, row) }}
            </span>
          </div>
        </q-card-section>
        <q-card-actions v-if="$slots['grid-actions']" align="right">
          <slot name="grid-actions" :row="row" :row-index="rowIndex" />
        </q-card-actions>
      </q-card>
    </template>

    <template v-slot:no-data="{ icon, message }">
      <div
        class="full-width row flex-center q-gutter-sm"
        :class="{
          'text-grey-1': $q.dark.isActive,
          'text-grey-9': !$q.dark.isActive,
        }"
      >
        <q-icon size="2em" :name="icon" />
        <span>
          {{ message }}
        </span>
      </div>
    </template>

    <template v-slot:pagination="scope">
      <q-btn
        data-cy="btn-prev-page"
        icon="chevron_left"
        :color="$q.dark.isActive ? 'grey-1' : 'grey-8'"
        round
        dense
        flat
        :disable="scope.isFirstPage"
        @click="scope.prevPage"
      />

      <q-btn
        data-cy="btn-next-page"
        icon="chevron_right"
        :color="$q.dark.isActive ? 'grey-1' : 'grey-8'"
        round
        dense
        flat
        :disable="scope.isLastPage"
        @click="scope.nextPage"
      />
    </template>

    <template
      v-for="slot in forwardedSlots"
      v-slot:[slot]="scope: any"
    >
      <slot :name="slot" v-bind="scope || {}" />
    </template>
  </q-table>
</template>

<script setup lang="ts">
import type { PropType } from 'vue';
import { computed, useSlots } from 'vue';
import type { QTableColumn } from 'quasar';
import type {
  ClientViewMode,
  TableRow,
} from 'src/util/Interface';

const props = defineProps({
  rows: {
    type: Array as PropType<TableRow[]>,
    required: true,
    default: (): TableRow[] => []
  },
  columns: {
    type: Array as PropType<QTableColumn[]>,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  rowKey: {
    type: String,
    default: 'uuid'
  },
  hidePagination: {
    type: Boolean,
    default: false
  },
  viewMode: {
    type: String as PropType<ClientViewMode>,
    default: 'table' as ClientViewMode
  }
});

const slots = useSlots();
const forwardedSlots = computed<string[]>(() =>
  Object.keys(slots).filter((slot: string) => !['grid', 'grid-actions'].includes(slot))
);

const gridColumns = computed<QTableColumn[]>(() =>
  props.columns.filter((column: QTableColumn) => column.name !== 'actions'),
);

const titleColumn = computed<QTableColumn | undefined>(() => gridColumns.value[0]);

function getColumnValue(column: QTableColumn, row: TableRow): string {
  const rawValue: unknown = typeof column.field === 'function'
    ? column.field(row)
    : row[column.field];
  const formattedValue: string | undefined = column.format?.(rawValue, row);
  const value: unknown = formattedValue ?? rawValue;

  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return JSON.stringify(value);
}

defineOptions({
  name: 'DefaultTable'
});
</script>
