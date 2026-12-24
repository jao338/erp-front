<template>
  <q-btn
    data-cy="btn-user"
    class="bg-white text-primary"
    round
    push
    :aria-label="t('userMenu')"
    :label="user?.nome.substring(0, 2).toUpperCase() ?? ''"
  >
    <q-menu
      data-cy="menu-user"
      transition-show="jump-down"
      transition-hide="jump-up"
      :offset="[0, 20]"
      class="q-pa-xs"
    >
      <div class="row no-wrap q-pa-md items-start gt-xs">
        <div class="column menu-column">
          <div class="text-subtitle1 q-mb-sm">
            <q-btn
              flat
              round
              icon="tune"
              :aria-label="t('layoutMode')"
              v-close-popup
              @click="layoutDialog = true"
            >
              <q-tooltip>{{ t('layoutMode') }}</q-tooltip>
            </q-btn>
          </div>
        </div>

        <q-separator
          vertical
          class="q-mx-lg user-toolbar-separator self-center"
        />

        <div class="column menu-column">
          <div class="text-subtitle1 q-mb-sm">
            <InputSelect
              class="desktop-select"
              v-model="currentLang"
              :options="languages"
              :label="t('language')"
            />
          </div>
        </div>

        <q-separator
          vertical
          class="q-mx-lg user-toolbar-separator self-center"
        />

        <div class="column menu-column">
          <div class="text-subtitle1 q-mb-sm">
            {{ t('configuration', 2) }}
          </div>
          <q-toggle
            class="user-toolbar-dark-toggle"
            :model-value="darkMode"
            :label="t('darkMode')"
            v-close-popup
            @click="useSystemStore.toggleDarkMode"
          />
        </div>

        <q-separator
          vertical
          class="q-mx-lg user-toolbar-separator self-center"
        />

        <div class="column menu-column">
          <div class="text-subtitle1 q-mb-md">{{ user?.nome }}</div>
          <q-btn
            data-cy="btn-logout"
            color="negative"
            :label="t('logout')"
            push
            size="sm"
            v-close-popup
            @click="logout"
          />
        </div>
      </div>

      <q-list class="lt-sm" bordered separator>
        <q-item v-close-popup clickable @click="layoutDialog = true">
          <q-item-section avatar>
            <q-icon name="tune" />
          </q-item-section>
          <q-item-section>{{ t('layoutMode') }}</q-item-section>
        </q-item>

        <q-item>
          <q-item-section avatar>
            <q-icon name="language" />
          </q-item-section>
          <q-item-section>
            <InputSelect
              v-model="currentLang"
              :options="languages"
              :label="t('language')"
            />
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section avatar>
            <q-icon name="dark_mode" />
          </q-item-section>
          <q-item-section>{{ t('darkMode') }}</q-item-section>
          <q-item-section side>
            <q-toggle
              v-close-popup
              :model-value="darkMode"
              :aria-label="t('darkMode')"
              @click.stop="useSystemStore.toggleDarkMode"
            />
          </q-item-section>
        </q-item>

        <q-item v-close-popup clickable @click="logout">
          <q-item-section avatar>
            <q-icon name="logout" color="negative" />
          </q-item-section>
          <q-item-section class="text-negative">
            {{ t('logout') }}
          </q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>

  <q-dialog v-model="layoutDialog">
    <q-card class="layout-dialog">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h6 text-weight-bold">{{ t('layoutMode') }}</div>
          <div class="text-caption text-grey-7">{{ t('layoutModeDescription') }}</div>
        </div>
        <q-btn v-close-popup flat round dense icon="close" />
      </q-card-section>

      <q-card-section class="q-pt-none">
        <q-list bordered separator class="rounded-borders">
          <q-item
            v-for="mode in layoutModes"
            :key="mode.value"
            v-ripple
            clickable
            :active="useSystemStore.layoutMode === mode.value"
            active-class="bg-primary text-white"
            @click="selectLayoutMode(mode.value)"
          >
            <q-item-section avatar>
              <q-icon :name="mode.icon" />
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ mode.label }}</q-item-label>
              <q-item-label caption :class="useSystemStore.layoutMode === mode.value ? 'text-white' : ''">
                {{ mode.description }}
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-icon
                v-if="useSystemStore.layoutMode === mode.value"
                name="check_circle"
              />
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { systemStore } from 'stores/system';
import { authStore } from 'stores/auth';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';

import type {
  OptionsSelect,
  RequestErrors,
  ViewModeOption,
} from 'src/util/Interface';
import { computed, ref, watch } from 'vue';

import InputSelect from 'components/inputs/InputSelect.vue';

import AuthService from 'pages/Auth/Util/AuthService';
import useHelpers from 'src/composables/useHelpers';
import { useI18n } from 'vue-i18n';
import { Lang, LayoutMode } from 'src/util/Enums';

const useSystemStore = systemStore();
const useAuthStore = authStore();

const { darkMode } = storeToRefs(useSystemStore);
const { user } = storeToRefs(useAuthStore);
const { requestLogout } = AuthService('/logout');
const { toggleLoading, getRequestErrors } = useHelpers();

const { locale, t } = useI18n();

const loadingLogin = ref<boolean>(false);
const errors = ref<RequestErrors>({});
const languages = ref<OptionsSelect[]>([
  { label: t('portuguese'), value: Lang.Portuguese },
  { label: t('english'), value: Lang.English },
]);

const currentLang = ref<Lang>(locale.value as Lang);
const router      = useRouter();
const layoutDialog = ref<boolean>(false);
const layoutModes = computed<ViewModeOption<LayoutMode>[]>(() => [
  {
    value: LayoutMode.Default,
    icon: 'view_sidebar',
    label: t('layoutModeDefault'),
    description: t('layoutModeDefaultDescription'),
  },
  {
    value: LayoutMode.HorizontalCards,
    icon: 'view_quilt',
    label: t('layoutModeHorizontal'),
    description: t('layoutModeHorizontalDescription'),
  },
]);

function selectLayoutMode(mode: LayoutMode): void {
  useSystemStore.setLayoutMode(mode);
  layoutDialog.value = false;
}

async function logout(): Promise<void> {
  toggleLoading(loadingLogin);
  try {
    await requestLogout(t('logoutSuccess')).finally(() =>
      void router.replace({ name: 'login' }),
    );
  } catch (error: unknown) {
    errors.value = getRequestErrors(error);
  } finally {
    toggleLoading(loadingLogin);
  }
}

watch(currentLang, (lang) => {
  useSystemStore.setLanguage(lang);
});

defineOptions({
  name: 'UserToolbar',
});
</script>
