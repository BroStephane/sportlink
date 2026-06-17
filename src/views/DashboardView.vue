<script setup lang="ts">
import { Award, Bell, Clock, MapPin, RotateCcw, Target, TrendingUp, Users } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import BottomSheet from '../components/BottomSheet.vue';
import { api, store } from '../mockApi';

const metricIcon = { primary: TrendingUp, white: Award, green: Target } as const;
const selectedUpcoming = ref<(typeof store.upcomingSessions)[number] | null>(null);
const unreadNotifications = computed(() => store.notifications.filter((item) => !item.read).length);
</script>

<template>
  <main class="screen">
    <section class="top-panel">
      <div class="header-row">
        <div>
          <p class="muted small">Bonjour,</p>
          <h1>{{ store.profile.name }}</h1>
        </div>
        <div class="header-actions">
          <button class="icon-button" aria-label="Reinitialiser la demo" @click="api.resetDemo()"><RotateCcw :size="19" /></button>
          <button class="icon-button large" aria-label="Notifications" @click="api.markNotificationsRead()">
            <Bell :size="22" />
            <span v-if="unreadNotifications" class="alert-dot"></span>
          </button>
        </div>
      </div>

      <div class="metric-strip">
        <article v-for="metric in store.metrics" :key="metric.label" class="metric-card" :class="`metric-card--${metric.kind}`">
          <component :is="metricIcon[metric.kind as keyof typeof metricIcon]" :size="24" />
          <p>{{ metric.label }}</p>
          <strong>{{ metric.value }}</strong>
        </article>
      </div>
    </section>

    <section class="content-section">
      <h2>Sessions a venir</h2>
      <div class="horizontal-list">
        <article v-for="session in store.upcomingSessions" :key="session.id" class="session-preview">
          <div class="card-title-row">
            <div class="emoji-box">{{ session.icon }}</div>
            <div>
              <h3>{{ session.sport }}</h3>
              <p class="muted small">{{ session.participants }} joueurs</p>
            </div>
          </div>
          <div class="detail-lines">
            <span><Clock :size="16" />{{ session.date }} • {{ session.time }}</span>
            <span><MapPin :size="16" />{{ session.location }}</span>
          </div>
          <button class="primary-button" @click="selectedUpcoming = session">Voir les details</button>
        </article>
      </div>
    </section>

    <section class="content-section last">
      <h2>Activite passee</h2>
      <article v-for="activity in store.pastActivity" :key="activity.id" class="activity-row">
        <div class="card-title-row">
          <div class="emoji-box small-box">{{ activity.icon }}</div>
          <div>
            <h3>{{ activity.sport }}</h3>
            <p class="muted small">{{ activity.date }} • {{ activity.location }}</p>
          </div>
        </div>
        <div class="rating">★ <span>{{ activity.rating }}</span></div>
      </article>
    </section>

    <BottomSheet v-if="selectedUpcoming" :title="selectedUpcoming.sport" @close="selectedUpcoming = null">
      <div class="session-detail">
        <div class="detail-lines">
          <span><Clock :size="16" />{{ selectedUpcoming.date }} • {{ selectedUpcoming.time }}</span>
          <span><MapPin :size="16" />{{ selectedUpcoming.location }}</span>
          <span><Users :size="16" />{{ selectedUpcoming.participants }} joueurs deja confirmes</span>
        </div>
        <p class="muted">La fiche est synchronisee avec le planning mocke. Les changements faits dans Sessions se refletent ici.</p>
      </div>
    </BottomSheet>
  </main>
</template>
