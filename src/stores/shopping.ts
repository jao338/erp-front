import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { TableViewMode } from 'src/util/Interface';

export const shoppingStore = defineStore(
  'shoppings',
  () => {
    const uuid_shopping = ref<string>('');
    const viewMode = ref<TableViewMode>('table');
    function setUuidShopping(element: string): void {
      uuid_shopping.value = element;
    }
    function resetUuidShopping(): void {
      uuid_shopping.value = '';
    }
    function setViewMode(mode: TableViewMode): void {
      viewMode.value = mode;
    }

    return {
      uuid_shopping,
      viewMode,
      setUuidShopping,
      resetUuidShopping,
      setViewMode,
    };
  },
  {
    persist: true,
  },
);
