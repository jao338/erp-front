import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { TableViewMode } from 'src/util/Interface';

export const supplierStore = defineStore(
  'suppliers',
  () => {
    const uuid_supplier = ref<string>('');
    const viewMode = ref<TableViewMode>('table');
    function setUuidSupplier(element: string): void {
      uuid_supplier.value = element;
    }
    function resetUuidSupplier(): void {
      uuid_supplier.value = '';
    }
    function setViewMode(mode: TableViewMode): void {
      viewMode.value = mode;
    }

    return {
      uuid_supplier,
      viewMode,
      setUuidSupplier,
      resetUuidSupplier,
      setViewMode,
    };
  },
  {
    persist: true,
  },
);
