<script setup lang="ts">
import { store } from '../mockApi';
</script>

<template>
  <Transition name="toast">
    <div v-if="store.toast" class="toast">{{ store.toast }}</div>
  </Transition>
</template>
