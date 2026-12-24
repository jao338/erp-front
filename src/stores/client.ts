import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { TableViewMode } from 'src/util/Interface';

export const clientStore = defineStore(
  'clients',
  () => {
    const uuid_client = ref<string>('');
    const viewMode = ref<TableViewMode>('table');

    function setUuidClient(element: string): void {
      uuid_client.value = element;
    }

    function resetUuidClient(): void {
      uuid_client.value = '';
    }

    function setViewMode(mode: TableViewMode): void {
      viewMode.value = mode;
    }

    return {
      uuid_client,
      viewMode,
      setUuidClient,
      resetUuidClient,
      setViewMode,
    };
  },
  {
    persist: true,
  },
);