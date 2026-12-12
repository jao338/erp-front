<template>
  <q-btn-toggle
    v-bind="$attrs"
    :model-value="modelValue"
    :options="options"
    @update:model-value="updateModelValue"
  />
</template>

<script setup lang="ts">
import type { ButtonToggle as ButtonToggleProps } from 'src/util/Interface';

defineProps<ButtonToggleProps>();

const emit = defineEmits<{
  'update:modelValue': [value: string | number | boolean];
}>();

function updateModelValue(value: string | number | boolean): void {
  emit('update:modelValue', value);
}

defineOptions({
  inheritAttrs: false,
  name: 'ButtonToggle',
});
</script>
