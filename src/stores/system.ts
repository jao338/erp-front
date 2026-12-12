import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import { Lang } from 'src/util/Enums';

import { i18n } from 'boot/i18n';

export type LayoutMode = 'default' | 'horizontal-cards';

export const systemStore = defineStore(
  'system',
  () => {
    const darkMode       = ref<boolean>(false);
    const menuOpen       = ref<boolean>(false);
    const layoutMode     = ref<LayoutMode>('default');
    const language       = ref<Lang>(Lang.Portuguese);
    const $q             = useQuasar();
    const temporaryEmail = ref<string>('');

    function toggleDarkMode(): void {
      darkMode.value = !darkMode.value;
      setDarkMode();
    }

    function toggleMenu(): void {
      menuOpen.value = !menuOpen.value;
    }

    function setLayoutMode(mode: LayoutMode): void {
      layoutMode.value = mode;
    }

    function setLanguage(lang: Lang): void {
      language.value = lang;
      i18n.global.locale.value = lang;
    }

    function setTemporaryEmail(email: string): void {
      temporaryEmail.value = email;
    }

    function setDarkMode(): void {
      $q.dark.set(darkMode.value);
    }

    return {
      darkMode,
      menuOpen,
      layoutMode,
      language,
      temporaryEmail,
      toggleDarkMode,
      toggleMenu,
      setLayoutMode,
      setDarkMode,
      setTemporaryEmail,
      setLanguage
    };
  },
  {
    persist: {
      pick: ['darkMode', 'language', 'layoutMode'],
    },
  }
);
