import { defineStore } from 'pinia';
import { ref } from 'vue';

export const clientStore = defineStore(
  'clients',
  () => {
    const uuid_client = ref<string>('');

    function setUuidClient(element: string): void {
      uuid_client.value = element;
    }

    function resetUuidClient(): void {
      uuid_client.value = '';
    }

    return {
      uuid_client,
      setUuidClient,
      resetUuidClient,
    };
  },
  {
    persist: true,
  },
);