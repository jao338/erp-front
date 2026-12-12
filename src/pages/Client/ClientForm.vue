<template>
  <CardGeneric
    :label="useClientStore.uuid_client ? $t('edit') : $t('add')"
    :icon="useClientStore.uuid_client ? 'edit' : 'add'"
    class="client-data-card"
    :class="{
      'client-data-card--horizontal': useSystemStore.layoutMode === LayoutMode.HorizontalCards,
      'shadow-2': useSystemStore.layoutMode === LayoutMode.HorizontalCards,
    }"
  >
    <div v-if="loadingData" class="row q-col-gutter-md q-pa-md">
      <template v-for="(element, index) in skeleton" :key="index">
        <Skeleton v-for="n in element.qtd" :key="n" :class="element.class" />
      </template>
    </div>
    <q-form
      ref="formRef"
      class="row q-col-gutter-md q-pa-md"
      @submit.prevent="submitForm()"
      v-if="!loadingData"
    >
      <InputText
        v-model="form.nome"
        data-cy="client-name"
        class="col-xs-12 col-sm-12 col-md-3 col-lg-3 col-xl-3"
        maxLength="50"
        :rules="[validateRequiredField]"
        :label="$t('name')"
        hasRequestErrors
        :requestErrors="{ errors: errors, field: 'nome' }"
      />

      <InputText
        v-model="form.email"
        data-cy="client-email"
        class="col-xs-12 col-sm-12 col-md-3 col-lg-3 col-xl-3"
        :label="$t('email')"
        hasRequestErrors
        :requestErrors="{ errors: errors, field: 'email' }"
      />

      <InputText
        v-model="form.telefone"
        data-cy="client-phone"
        class="col-xs-12 col-sm-12 col-md-3 col-lg-3 col-xl-3"
        :label="$t('phone')"
        :hint="$t('phoneFormatHint')"
        hasRequestErrors
        :requestErrors="{ errors: errors, field: 'telefone' }"
        :mask="Mask.TelefoneMovel"
        unmasked-value
      />

      <InputSelect
        v-model="form.tipo"
        data-cy="client-type"
        class="col-xs-12 col-sm-12 col-md-3 col-lg-3 col-xl-3"
        :label="$t('type')"
        :options="optionsType"
      />

      <InputText
        v-model="form.cpf"
        data-cy="client-cpf"
        class="col-xs-12 col-sm-12 col-md-3 col-lg-3 col-xl-3"
        :label="$t('cpf')"
        hasRequestErrors
        :requestErrors="{ errors: errors, field: 'cpf' }"
        :mask="Mask.Cpf"
        unmasked-value
      />

      <InputText
        v-model="form.cnpj"
        data-cy="client-cnpj"
        class="col-xs-12 col-sm-12 col-md-3 col-lg-3 col-xl-3"
        :label="$t('cnpj')"
        hasRequestErrors
        :requestErrors="{ errors: errors, field: 'cnpj' }"
        :mask="Mask.Cnpj"
        unmasked-value
        v-if="form.tipo !== PersonType.Individual"
      />

      <q-card-actions class="col-12 justify-end q-mt-lg">
        <ButtonGeneric
          :label="$t('back')"
          :aria-label="$t('back')"
          :to="{ name: 'client' }"
          class="text-capitalize"
          color="primary"
          icon="arrow_back"
          data-cy="btn-back"
        />
        <ButtonGeneric
          :loading="loadingSubmit"
          :label="$t('save')"
          data-cy="btn-salvar"
          type="submit"
          color="positive"
          icon="save"
          class="button-rounded"
        />
      </q-card-actions>
    </q-form>
  </CardGeneric>
</template>

<script setup lang="ts">
import CardGeneric from 'components/cards/CardGeneric.vue';
import Skeleton from 'components/skeletons/Skeleton.vue';
import ButtonGeneric from 'components/buttons/ButtonGeneric.vue';
import InputText from 'components/inputs/InputText.vue';
import InputSelect from 'components/inputs/InputSelect.vue';

import useValidations from 'src/composables/useValidations';
import useHelpers from 'src/composables/useHelpers';
import useClientService from './Util/ClientService';

import { LayoutMode, Mask, PersonType } from 'src/util/Enums';

import type { OptionsSelect, RequestErrors, SkeletonItem } from 'src/util/Interface';
import type { Client } from './Util/ClientInterface';

import { useI18n } from 'vue-i18n';
import { onMounted, ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';

import { clientStore } from 'stores/client';
import { systemStore } from 'stores/system';
import { useMeta } from 'quasar';

const { validateRequiredField }             = useValidations();
const { toggleLoading, getRequestErrors }   = useHelpers();
const { create, update, show }              = useClientService('clients');

const { t } = useI18n();

const useClientStore = clientStore();
const useSystemStore = systemStore();

const loadingData = ref<boolean>(false);
const loadingSubmit = ref<boolean>(false);

const router = useRouter();
const route = useRoute();

const errors = ref<RequestErrors>({});
const form = ref<Client>({
  uuid: '',
  nome: '',
  email: '',
  telefone: '',
  cpf: '',
  cnpj: '',
  tipo: PersonType.Company,
})

const skeleton: SkeletonItem[] = [
  { qtd: 4, class: 'col-xs-12 col-sm-12 col-md-3 col-lg-3 col-xl-3' }
];

const optionsType: OptionsSelect[] = [
  { label: t('individual'), value: PersonType.Individual },
  { label: t('company'), value: PersonType.Company }
];

async function showForm(): Promise<void> {
  toggleLoading(loadingData);
  try {
    const data = await show<Client>(useClientStore.uuid_client);
    form.value = data.data;
  } catch {
    return;
  } finally {
    toggleLoading(loadingData);
  }
}

async function submitForm(): Promise<void> {
  toggleLoading(loadingSubmit);
  try {
    if(!useClientStore.uuid_client){
      const data = await create<Client>(form.value);
      useClientStore.setUuidClient(data.data.uuid);
      await router.push({ name: 'client' });
    }else{
      await update(useClientStore.uuid_client, form.value);
      await router.push({ name: 'client' });
    }

  } catch (error: unknown) {
    errors.value = getRequestErrors(error);
  } finally {
    toggleLoading(loadingSubmit);
  }
}


useMeta(() => {
  return {
    title: (t('client') + ' - ') + (useClientStore.uuid_client ? t('edit') : t('add')),
  };
});

defineOptions({
  name: 'ClientForm',
});

onMounted(async () => {
  if(route.name === 'client-add'){
    useClientStore.resetUuidClient();
    return;
  }

  if(useClientStore.uuid_client === route.params.uuid_client){
    await showForm();
    return;
  }

  await router.push({ name: 'client' });
})
</script>
