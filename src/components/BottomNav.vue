<script setup lang="ts">
import { Calendar, Home, MessageCircle, Search, User } from 'lucide-vue-next';
import type { TabKey } from '../mockApi';

defineProps<{
  activeTab: TabKey;
  unreadCount: number;
}>();

const emit = defineEmits<{
  'update:activeTab': [value: TabKey];
}>();

const tabs = [
  { key: 'home', label: 'Accueil', icon: Home },
  { key: 'explore', label: 'Explorer', icon: Search },
  { key: 'sessions', label: 'Sessions', icon: Calendar },
  { key: 'messages', label: 'Chat', icon: MessageCircle },
  { key: 'profile', label: 'Profil', icon: User },
] as const;
</script>

<template>
  <nav class="bottom-nav">
    <button
      v-for="tab in tabs"
      :key="tab.key"
      class="bottom-nav__item"
      :class="{ 'is-active': activeTab === tab.key }"
      @click="emit('update:activeTab', tab.key)"
    >
      <span class="nav-icon-wrap">
        <component :is="tab.icon" :size="24" :fill="activeTab === tab.key && tab.key === 'home' ? 'currentColor' : 'none'" />
        <span v-if="tab.key === 'messages' && unreadCount > 0" class="nav-dot"></span>
      </span>
      <span>{{ tab.label }}</span>
    </button>
  </nav>
</template>
