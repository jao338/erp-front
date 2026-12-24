import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { TableViewMode } from 'src/util/Interface';

export const productStore = defineStore(
  'products',
  () => {
    const uuid_product = ref<string>('');
    const viewMode = ref<TableViewMode>('table');
    function setUuidProduct(element: string): void {
      uuid_product.value = element;
    }
    function resetUuidProduct(): void {
      uuid_product.value = '';
    }
    function setViewMode(mode: TableViewMode): void {
      viewMode.value = mode;
    }

    return {
      uuid_product,
      viewMode,
      setUuidProduct,
      resetUuidProduct,
      setViewMode,
    };
  },
  {
    persist: true,
  },
);
