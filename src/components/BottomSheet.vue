<script setup lang="ts">
import { X } from 'lucide-vue-next';

defineProps<{
  title: string;
}>();

const emit = defineEmits<{
  close: [];
}>();
</script>

<template>
  <div class="sheet-backdrop" @click.self="emit('close')">
    <section class="sheet">
      <header class="sheet__header">
        <h2>{{ title }}</h2>
        <button class="icon-button" @click="emit('close')" aria-label="Fermer">
          <X :size="20" />
        </button>
      </header>
      <slot />
    </section>
  </div>
</template>
