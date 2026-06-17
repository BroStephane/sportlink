<script setup lang="ts">
import { computed, ref } from 'vue';
import BottomNav from './components/BottomNav.vue';
import Toast from './components/Toast.vue';
import { store, type TabKey } from './mockApi';
import DashboardView from './views/DashboardView.vue';
import ExploreView from './views/ExploreView.vue';
import MessagesView from './views/MessagesView.vue';
import ProfileView from './views/ProfileView.vue';
import SessionsView from './views/SessionsView.vue';

const activeTab = ref<TabKey>('home');
const navHidden = ref(false);
const unreadCount = computed(() => store.conversations.filter((conversation) => conversation.unread).length);
</script>

<template>
  <div class="page-shell">
    <div class="phone-frame">
      <Transition name="fade-slide" mode="out-in">
        <DashboardView v-if="activeTab === 'home'" key="home" />
        <ExploreView v-else-if="activeTab === 'explore'" key="explore" />
        <SessionsView v-else-if="activeTab === 'sessions'" key="sessions" />
        <MessagesView v-else-if="activeTab === 'messages'" key="messages" @nav-hidden="navHidden = $event" />
        <ProfileView v-else key="profile" />
      </Transition>
      <BottomNav v-if="!navHidden" v-model:active-tab="activeTab" :unread-count="unreadCount" />
      <div v-if="store.loading" class="loading-bar"></div>
      <div v-if="store.loading && store.busyLabel" class="busy-pill">{{ store.busyLabel }}</div>
      <Toast />
    </div>
  </div>
</template>
