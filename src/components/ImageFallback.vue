<script setup lang="ts">
import { ref } from 'vue';

defineProps<{
  src: string;
  alt: string;
  class?: string | Record<string, boolean> | Array<string | Record<string, boolean>>;
}>();

const failed = ref(false);
</script>

<template>
  <img v-if="!failed" :src="src" :alt="alt" :class="$props.class" @error="failed = true" />
  <div v-else :class="['image-fallback', $props.class]">
    <span>{{ alt.slice(0, 1) }}</span>
  </div>
</template>
