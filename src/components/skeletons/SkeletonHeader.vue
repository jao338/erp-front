<template>
  <q-header reveal>
    <q-toolbar class="q-pa-sm">
      <div class="header-leading row items-center">
        <q-btn
          v-if="useSystemStore.layoutMode === LayoutMode.Default"
          flat
          round
          icon="menu"
          data-cy="btn-toggleMenu"
          @click="useSystemStore.toggleMenu"
        />
        <q-img
          v-if="useSystemStore.layoutMode !== LayoutMode.Default"
          src="~src/assets/images/git.png"
          alt="GitHub"
          class="project-logo"
          fit="contain"
        />
      </div>

      <q-toolbar-title class="row justify-center items-center q-gutter-sm">
        <router-link
          :to="{ name: 'home' }"
          class="header-company-link text-overline text-bold text-white"
        >
          {{ t('companyName') }}
        </router-link>
      </q-toolbar-title>

      <UserToolbar />
    </q-toolbar>

    <SkeletonMenu v-if="useSystemStore.layoutMode === LayoutMode.HorizontalCards" />
  </q-header>

</template>

<script setup lang="ts">
import UserToolbar from 'components/utils/UserToolbar.vue';
import SkeletonMenu from 'components/skeletons/SkeletonMenu.vue';
import { systemStore } from 'stores/system';
import { LayoutMode } from 'src/util/Enums';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

defineOptions({
  name: 'SkeletonHeader',
});

const useSystemStore = systemStore();
</script>
