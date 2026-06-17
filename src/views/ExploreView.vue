<script setup lang="ts">
import { Calendar, Check, Filter, MapPin, Search, ShieldCheck, Users, X } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import BottomSheet from '../components/BottomSheet.vue';
import ImageFallback from '../components/ImageFallback.vue';
import { allSports, api, levelLabels, store, type ProfileCard, type SearchPlayer, type SearchTeam, type Sport } from '../mockApi';

const mode = ref<'match' | 'search'>('match');
const searchType = ref<'players' | 'teams'>('players');
const currentCardIndex = ref(0);
const query = ref('');
const activeSport = ref<Sport | 'Tous'>('Tous');
const cardMoving = ref(false);
const selectedPlayer = ref<SearchPlayer | null>(null);
const selectedTeam = ref<SearchTeam | null>(null);
const sports: Array<Sport | 'Tous'> = ['Tous', ...allSports];

const availableProfiles = computed(() => store.profiles.filter((profile) => profile.status !== 'passed'));
const currentProfile = computed(() => availableProfiles.value[currentCardIndex.value % Math.max(availableProfiles.value.length, 1)]);
const filteredPlayers = computed(() => store.searchPlayers.filter((player) => {
  const matchSport = activeSport.value === 'Tous' || player.sport === activeSport.value;
  const matchQuery = `${player.name} ${player.sport} ${player.level}`.toLowerCase().includes(query.value.toLowerCase());
  return matchSport && matchQuery;
}));
const filteredTeams = computed(() => store.searchTeams.filter((team) => {
  const matchSport = activeSport.value === 'Tous' || team.sport === activeSport.value;
  const matchQuery = `${team.name} ${team.sport} ${team.level} ${team.city}`.toLowerCase().includes(query.value.toLowerCase());
  return matchSport && matchQuery;
}));

async function pass(profile: ProfileCard) {
  cardMoving.value = true;
  await api.passProfile(profile);
  currentCardIndex.value = currentCardIndex.value % Math.max(availableProfiles.value.length, 1);
  window.setTimeout(() => (cardMoving.value = false), 80);
}

async function connect(profile: ProfileCard) {
  cardMoving.value = true;
  await api.connectProfile(profile);
  currentCardIndex.value = (currentCardIndex.value + 1) % Math.max(availableProfiles.value.length, 1);
  window.setTimeout(() => (cardMoving.value = false), 80);
}

async function invite(player: SearchPlayer) {
  await api.invitePlayer(player);
  selectedPlayer.value = null;
}

async function challenge(team: SearchTeam) {
  await api.challengeSearchTeam(team);
  selectedTeam.value = null;
}
</script>

<template>
  <main class="screen">
    <section class="top-panel">
      <h1>Explorer</h1>
      <div class="segmented">
        <button :class="{ active: mode === 'match' }" @click="mode = 'match'">Match intelligent</button>
        <button :class="{ active: mode === 'search' }" @click="mode = 'search'">Recherche</button>
      </div>
    </section>

    <section v-if="mode === 'match'" class="content-section">
      <article v-if="currentProfile" class="match-card" :class="{ moving: cardMoving }">
        <div class="match-photo">
          <ImageFallback :src="currentProfile.image" :alt="currentProfile.name" class="match-photo__img" />
          <div class="photo-shade"></div>
          <div class="match-badge">
            <strong>{{ currentProfile.matchPercentage }}%</strong>
            <span>Match</span>
          </div>
          <div class="match-name">
            <h2>{{ currentProfile.name }}, {{ currentProfile.age }}</h2>
            <span>{{ currentProfile.sport }} • {{ levelLabels[currentProfile.level] }}</span>
          </div>
        </div>
        <div class="match-body">
          <p>{{ currentProfile.bio }}</p>
          <div class="detail-lines">
            <span><MapPin :size="18" />{{ currentProfile.distance }} de vous</span>
            <span class="wrap-line"><Calendar :size="18" /><b v-for="time in currentProfile.availability" :key="time">{{ time }}</b></span>
          </div>
          <div v-if="currentProfile.status === 'connected'" class="realistic-state">Connecte - conversation ouverte dans Chat</div>
        </div>
      </article>
      <div v-else class="empty">Plus de profils disponibles pour le moment.</div>

      <div v-if="currentProfile" class="swipe-actions">
        <button class="round-action reject" aria-label="Passer" :disabled="store.loading" @click="pass(currentProfile)"><X :size="32" /></button>
        <button class="round-action accept" aria-label="Accepter" :disabled="store.loading" @click="connect(currentProfile)"><Check :size="40" /></button>
      </div>
      <p class="center muted small">{{ availableProfiles.length }} profils encore disponibles</p>
    </section>

    <section v-else class="content-section">
      <label class="search-box">
        <Search :size="20" />
        <input v-model="query" type="search" :placeholder="searchType === 'players' ? 'Rechercher des joueurs...' : 'Rechercher des equipes...'" />
      </label>

      <div class="segmented mini-segmented">
        <button :class="{ active: searchType === 'players' }" @click="searchType = 'players'">Joueurs</button>
        <button :class="{ active: searchType === 'teams' }" @click="searchType = 'teams'">Equipes</button>
      </div>

      <div class="chip-strip">
        <button v-for="sport in sports" :key="sport" :class="{ active: activeSport === sport }" @click="activeSport = sport">
          <Filter v-if="sport === 'Tous'" :size="14" />
          {{ sport === 'Tous' ? 'Tous sports' : sport }}
        </button>
      </div>

      <template v-if="searchType === 'players'">
        <article v-for="player in filteredPlayers" :key="player.id" class="player-result">
          <ImageFallback :src="player.image" :alt="player.name" class="result-avatar" />
          <div>
            <h3>{{ player.name }}, {{ player.age }}</h3>
            <p class="muted small">{{ player.sport }} • {{ levelLabels[player.level] }}</p>
            <div class="mini-meta"><span><MapPin :size="12" />{{ player.distance }}</span><span>★ {{ player.rating }}</span></div>
            <span v-if="player.status !== 'available'" class="inline-status">{{ player.status === 'invited' ? 'Invitation envoyee' : 'Connecte' }}</span>
          </div>
          <button @click="selectedPlayer = player">{{ player.status === 'available' ? 'Voir' : 'Ouvrir' }}</button>
        </article>
        <p v-if="filteredPlayers.length === 0" class="empty">Aucun joueur ne correspond a cette recherche.</p>
      </template>

      <template v-else>
        <article v-for="team in filteredTeams" :key="team.id" class="team-search-result">
          <div class="team-logo" :style="{ background: team.color }">{{ team.name.slice(0, 1) }}</div>
          <div>
            <h3>{{ team.name }}</h3>
            <p class="muted small">{{ team.sport }} • {{ levelLabels[team.level] }} • {{ team.city }}</p>
            <div class="mini-meta"><span><MapPin :size="12" />{{ team.distance }}</span><span><Users :size="12" />{{ team.members }} membres</span></div>
            <span v-if="team.status === 'challenged'" class="inline-status">Demande envoyee</span>
          </div>
          <button @click="selectedTeam = team">Voir</button>
        </article>
        <p v-if="filteredTeams.length === 0" class="empty">Aucune equipe ne correspond a cette recherche.</p>
      </template>
    </section>

    <BottomSheet v-if="selectedPlayer" :title="selectedPlayer.name" @close="selectedPlayer = null">
      <div class="player-sheet">
        <ImageFallback :src="selectedPlayer.image" :alt="selectedPlayer.name" class="player-sheet__avatar" />
        <p>{{ selectedPlayer.sport }} • {{ levelLabels[selectedPlayer.level] }} • {{ selectedPlayer.distance }}</p>
        <div class="detail-lines compact">
          <span><Calendar :size="14" />{{ selectedPlayer.availability.join(', ') }}</span>
          <span>★ Note moyenne {{ selectedPlayer.rating }}/5</span>
        </div>
        <button class="primary-button tall" :disabled="selectedPlayer.status !== 'available' || store.loading" @click="invite(selectedPlayer)">
          {{ selectedPlayer.status === 'available' ? 'Inviter a une session' : 'Invitation deja envoyee' }}
        </button>
      </div>
    </BottomSheet>

    <BottomSheet v-if="selectedTeam" :title="selectedTeam.name" @close="selectedTeam = null">
      <div class="player-sheet">
        <div class="team-logo big" :style="{ background: selectedTeam.color }">{{ selectedTeam.name.slice(0, 1) }}</div>
        <p>{{ selectedTeam.sport }} • {{ levelLabels[selectedTeam.level] }} • {{ selectedTeam.city }}</p>
        <div class="detail-lines compact">
          <span><MapPin :size="14" />{{ selectedTeam.distance }} de vous</span>
          <span><Users :size="14" />{{ selectedTeam.members }} membres actifs</span>
          <span><ShieldCheck :size="14" />Bilan {{ selectedTeam.record }}</span>
        </div>
        <button class="primary-button tall" :disabled="selectedTeam.status === 'challenged' || store.loading" @click="challenge(selectedTeam)">
          {{ selectedTeam.status === 'challenged' ? 'Demande deja envoyee' : 'Proposer un match' }}
        </button>
      </div>
    </BottomSheet>
  </main>
</template>
