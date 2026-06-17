<script setup lang="ts">
import { Bell, Calendar, ChevronRight, HelpCircle, LogOut, MapPin, Settings, Shield, Star } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import BottomSheet from '../components/BottomSheet.vue';
import ImageFallback from '../components/ImageFallback.vue';
import { api, levelLabels, mockDelay, showToast, store, type Level, type Sport } from '../mockApi';

const showSettings = ref(false);
const showAddSport = ref(false);
const editingSport = ref<{ name: Sport; level: Level; icon: string } | null>(null);
const newSport = ref<Sport>('Padel');
const newLevel = ref<Level>('Debutant');
const editSportName = ref<Sport>('Tennis');
const editSportLevel = ref<Level>('Intermediaire');

const accountItems = computed(() => [
  { icon: MapPin, label: 'Localisation', value: 'New York, NY', color: 'blue' },
  { icon: Calendar, label: 'Disponibilites', value: 'Soirs de semaine', color: 'green' },
  { icon: Bell, label: 'Notifications', value: store.notifications.some((item) => !item.read) ? 'A verifier' : 'A jour', color: 'orange' },
]);

const supportItems = [
  { icon: Shield, label: 'Confidentialite et securite', value: '', color: 'purple' },
  { icon: HelpCircle, label: 'Aide et support', value: '', color: 'blue' },
];

async function addSport() {
  await api.addSport(newSport.value, newLevel.value);
  showAddSport.value = false;
}

function openSportEditor(sport: { name: Sport; level: Level; icon: string }) {
  editingSport.value = sport;
  editSportName.value = sport.name;
  editSportLevel.value = sport.level;
}

async function saveSportEdit() {
  if (!editingSport.value) return;
  const previous = editingSport.value.name;
  await api.updateSport(previous, { sport: editSportName.value, level: editSportLevel.value });
  editingSport.value = null;
}

async function removeSport() {
  if (!editingSport.value) return;
  await api.removeSport(editingSport.value.name);
  editingSport.value = null;
}
</script>

<template>
  <main class="screen profile-screen">
    <section class="top-panel profile-top">
      <div class="header-row">
        <h1>Profil</h1>
        <button class="icon-button" aria-label="Parametres" @click="showSettings = true"><Settings :size="20" /></button>
      </div>

      <div class="profile-identity">
        <div class="profile-avatar-wrap">
          <ImageFallback :src="store.profile.avatar" alt="Profil" class="profile-avatar" />
          <span></span>
        </div>
        <h2>{{ store.profile.name }}</h2>
        <p class="muted small">Membre depuis {{ store.profile.memberSince }}</p>
        <div class="profile-stats">
          <div v-for="stat in store.profile.stats" :key="stat.label">
            <strong>{{ stat.value }}</strong>
            <span>{{ stat.label }}</span>
          </div>
        </div>
        <p class="profile-bio">{{ store.profile.bio }}</p>
      </div>
    </section>

    <section class="content-section">
      <h2>Mes sports</h2>
      <button v-for="sport in store.profile.sports" :key="sport.name" class="setting-row sport-edit-row" @click="openSportEditor(sport)">
        <div class="card-title-row">
          <div class="emoji-box small-box">{{ sport.icon }}</div>
          <div>
            <h3>{{ sport.name }}</h3>
            <p class="muted small">{{ levelLabels[sport.level] }}</p>
          </div>
        </div>
        <ChevronRight :size="20" />
      </button>
      <button class="secondary-button" @click="showAddSport = true">+ Ajouter un sport</button>
    </section>

    <section class="content-section">
      <h2>Reputation</h2>
      <article class="reputation-card">
        <div class="reputation-head">
          <div class="star-orb"><Star :size="28" fill="white" /></div>
          <div>
            <strong>4,8 <span>/5,0</span></strong>
            <p class="muted small">Base sur 47 sessions</p>
          </div>
        </div>
        <div class="score-line"><span>Ponctualite</span><b>4,9</b><i style="--score: 98%"></i></div>
        <div class="score-line blue"><span>Fair-play</span><b>4,8</b><i style="--score: 96%"></i></div>
        <div class="score-line purple"><span>Communication</span><b>4,7</b><i style="--score: 94%"></i></div>
      </article>
    </section>

    <section class="content-section">
      <h2>Compte</h2>
      <div class="settings-list">
        <button v-for="item in accountItems" :key="item.label" class="settings-list__item" @click="mockDelay(`${item.label} mis a jour`)">
          <component :is="item.icon" :class="item.color" :size="20" />
          <span><strong>{{ item.label }}</strong><small>{{ item.value }}</small></span>
          <ChevronRight :size="20" />
        </button>
      </div>

      <h2>Support</h2>
      <div class="settings-list">
        <button v-for="item in supportItems" :key="item.label" class="settings-list__item" @click="mockDelay(`${item.label} ouvert`)">
          <component :is="item.icon" :class="item.color" :size="20" />
          <span><strong>{{ item.label }}</strong><small>{{ item.value }}</small></span>
          <ChevronRight :size="20" />
        </button>
      </div>
      <button class="logout-button" @click="showToast('Session locale fermee')"><LogOut :size="20" /> Se deconnecter</button>
    </section>

    <BottomSheet v-if="showSettings" title="Parametres" @close="showSettings = false">
      <div class="sheet-actions">
        <button @click="api.markNotificationsRead()">Marquer les notifications comme lues</button>
        <button @click="mockDelay('Disponibilites enregistrees')">Modifier mes disponibilites</button>
        <button @click="api.resetDemo()">Reinitialiser la demo</button>
        <button @click="showSettings = false">Fermer</button>
      </div>
    </BottomSheet>

    <BottomSheet v-if="showAddSport" title="Ajouter un sport" @close="showAddSport = false">
      <form class="sheet-form" @submit.prevent="addSport">
        <label>Sport<select v-model="newSport"><option>Padel</option><option>Tennis</option><option>Basketball</option><option>Course</option><option>Football</option><option>Volleyball</option></select></label>
        <label>Niveau<select v-model="newLevel"><option value="Debutant">Debutant</option><option value="Intermediaire">Intermediaire</option><option value="Avance">Avance</option></select></label>
        <button class="primary-button tall" :disabled="store.loading">Ajouter</button>
      </form>
    </BottomSheet>

    <BottomSheet v-if="editingSport" :title="`Modifier ${editingSport.name}`" @close="editingSport = null">
      <form class="sheet-form" @submit.prevent="saveSportEdit">
        <label>Sport<select v-model="editSportName"><option>Padel</option><option>Tennis</option><option>Basketball</option><option>Course</option><option>Football</option><option>Volleyball</option></select></label>
        <label>Niveau<select v-model="editSportLevel"><option value="Debutant">Debutant</option><option value="Intermediaire">Intermediaire</option><option value="Avance">Avance</option></select></label>
        <button class="primary-button tall" :disabled="store.loading">Enregistrer</button>
        <button class="danger-button" type="button" :disabled="store.loading" @click="removeSport">Retirer ce sport</button>
      </form>
    </BottomSheet>
  </main>
</template>
