import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { TableViewMode } from 'src/util/Interface';

export const saleStore = defineStore(
  'sales',
  () => {
    const uuid_sale = ref<string>('');
    const viewMode = ref<TableViewMode>('table');
    function setUuidSale(element: string): void {
      uuid_sale.value = element;
    }
    function resetUuidSale(): void {
      uuid_sale.value = '';
    }
    function setViewMode(mode: TableViewMode): void {
      viewMode.value = mode;
    }

    return {
      uuid_sale,
      viewMode,
      setUuidSale,
      resetUuidSale,
      setViewMode,
    };
  },
  {
    persist: true,
  },
);
