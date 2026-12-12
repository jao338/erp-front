<template>
  <q-page class="q-pa-lg">
    <div v-if="useSystemStore.layoutMode === LayoutMode.Default" class="row justify-between items-center">
      <TitleH4
        data-cy="page-title"
        :title="$t('client')"
        :caption="$t('clientCaption')"
        class="col-xl-6 col-lg-6 col-md-6 col-sm-12 col-xs-12"
      />
      <div class="row col-xl-6 col-lg-6 col-md-6 col-sm-12 col-xs-12">
        <div class="full-width flex-end">
          <Breadcrumb v-if="!isMobileComputed"/>
        </div>
      </div>
      <div v-if="isIndexComputed" class="col-12 flex-end">
        <ButtonGeneric
          class="text-capitalize"
          color="primary"
          icon="add"
          :label="$t('add')"
          :aria-label="$t('add')"
          :to="{ name: 'client-add' }"
          data-cy="btn-add"
          :size="formatSizes('button')"
        />
      </div>
    </div>
    <q-card
      v-else
      class="page-heading page-heading--cards q-mb-lg"
      bordered
    >
      <q-card-section class="row justify-between items-center q-col-gutter-md">
        <TitleH4
          data-cy="page-title"
          :title="$t('client')"
          :caption="$t('clientCaption')"
          class="col-xl-6 col-lg-6 col-md-6 col-sm-12 col-xs-12"
        />
        <div class="row justify-end items-center col-xl-6 col-lg-6 col-md-6 col-sm-12 col-xs-12">
          <Breadcrumb v-if="!isMobileComputed"/>
          <ButtonGeneric
            v-if="isIndexComputed"
            class="text-capitalize q-ml-sm"
            color="primary"
            icon="add"
            :label="$t('add')"
            :aria-label="$t('add')"
            :to="{ name: 'client-add' }"
            data-cy="btn-add"
            :size="formatSizes('button')"
          />
        </div>
      </q-card-section>
    </q-card>
    <div class="q-my-lg">
      <router-view />
    </div>
  </q-page>
</template>

<script setup lang="ts">
import TitleH4 from 'components/titles/TitleH4.vue';
import ButtonGeneric from 'components/buttons/ButtonGeneric.vue';
import Breadcrumb from 'components/utils/Breadcrumb.vue';
import useFormat from 'src/composables/useFormat';

import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useMeta, useQuasar } from 'quasar';
import { useRouter } from 'vue-router';
import { systemStore } from 'stores/system';
import { LayoutMode } from 'src/util/Enums';

const { formatSizes } = useFormat();
const { t } = useI18n()

const $q     = useQuasar();
const router = useRouter();
const useSystemStore = systemStore();

const isIndexComputed  = computed<boolean>(() => router.currentRoute.value.name === 'client')
const isMobileComputed = computed<boolean>(() => $q.platform.is.mobile)

useMeta(() => {
  return {
    title: t('client'),
  };
});

defineOptions({
  name: 'ClientLayout',
});

</script>

<style scoped>
.page-heading {
  transition: box-shadow 0.2s ease, border-color 0.2s ease;
}

.page-heading--cards {
  border-color: rgb(25 118 210 / 20%);
  border-radius: 6px;
  box-shadow: 0 2px 8px rgb(0 0 0 / 6%);
}
</style>
