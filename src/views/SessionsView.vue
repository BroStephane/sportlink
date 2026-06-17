<script setup lang="ts">
import { Clock, MapPin, Plus, ShieldCheck, UserPlus, Users } from 'lucide-vue-next';
import { computed, reactive, ref } from 'vue';
import BottomSheet from '../components/BottomSheet.vue';
import ImageFallback from '../components/ImageFallback.vue';
import { api, levelLabels, store, type Invitation, type Level, type Session, type Sport, type Team, type TeamRole } from '../mockApi';

const activeTab = ref<'my' | 'invitations' | 'teams'>('my');
const showCreateModal = ref(false);
const showCreateTeam = ref(false);
const selectedSession = ref<Session | null>(null);
const selectedTeam = ref<Team | null>(null);
const selectedTeamId = ref<number | null>(null);
const memberName = ref('');
const memberRole = ref<TeamRole>('member');

const form = reactive({ sport: 'Tennis' as Sport, location: '', date: '', time: '', players: 4, notes: '' });
const teamForm = reactive({ name: '', sport: 'Tennis' as Sport, level: 'Intermediaire' as Level, city: '', role: 'captain' as TeamRole });

const selectedTeamForSession = computed(() => store.teams.find((team) => team.id === selectedTeamId.value) ?? null);
const pendingTeamMatches = computed(() => store.teamMatchInvitations.filter((item) => item.status === 'pending'));

function roleLabel(role: TeamRole) {
  return role === 'captain' ? 'Capitaine' : role === 'coach' ? 'Coach' : 'Membre';
}

function canManage(team: Team) {
  return ['captain', 'coach'].includes(team.currentUserRole);
}

async function acceptInvitation(invitation: Invitation) {
  await api.acceptInvitation(invitation);
  activeTab.value = 'my';
}

async function declineInvitation(invitation: Invitation) {
  await api.declineInvitation(invitation);
}

async function createSession() {
  await api.createSession(form);
  Object.assign(form, { sport: 'Tennis', location: '', date: '', time: '', players: 4, notes: '' });
  showCreateModal.value = false;
  activeTab.value = 'my';
}

async function createTeam() {
  await api.createTeam(teamForm);
  Object.assign(teamForm, { name: '', sport: 'Tennis', level: 'Intermediaire', city: '', role: 'captain' });
  showCreateTeam.value = false;
  activeTab.value = 'teams';
}

async function inviteMember() {
  if (!selectedTeam.value || !memberName.value.trim()) return;
  await api.inviteTeamMember(selectedTeam.value, memberName.value.trim(), memberRole.value);
  memberName.value = '';
  memberRole.value = 'member';
}

async function registerTeam() {
  if (!selectedSession.value || !selectedTeamForSession.value) return;
  await api.registerTeamToSession(selectedSession.value, selectedTeamForSession.value);
}
</script>

<template>
  <main class="screen">
    <section class="top-panel">
      <h1>Sessions</h1>
      <div class="segmented segmented-three">
        <button :class="{ active: activeTab === 'my' }" @click="activeTab = 'my'">Sessions</button>
        <button class="segmented-badge" :class="{ active: activeTab === 'invitations' }" @click="activeTab = 'invitations'">
          Invits
          <span v-if="store.invitations.length">{{ store.invitations.length }}</span>
        </button>
        <button class="segmented-badge" :class="{ active: activeTab === 'teams' }" @click="activeTab = 'teams'">
          Equipes
          <span v-if="pendingTeamMatches.length">{{ pendingTeamMatches.length }}</span>
        </button>
      </div>
    </section>

    <section v-if="activeTab === 'my'" class="content-section">
      <article v-for="session in store.sessions" :key="session.id" class="session-card">
        <div class="map-preview">
          <ImageFallback :src="session.mapImage" :alt="session.location" class="map-preview__img" />
          <span :class="['status-pill', session.status === 'Confirmee' ? 'green' : 'orange']">{{ session.status === 'Confirmee' ? 'Confirmee' : 'En attente' }}</span>
        </div>
        <div class="session-card__body">
          <div class="card-title-row">
            <div class="emoji-box small-box">{{ session.icon }}</div>
            <div>
              <h3>{{ session.sport }}</h3>
              <p class="muted small">{{ session.location }}</p>
            </div>
          </div>
          <div class="detail-lines">
            <span><Clock :size="16" />{{ session.date }} • {{ session.time }}</span>
            <span><Users :size="16" />{{ session.confirmedPlayers }}/{{ session.totalPlayers }} joueurs confirmes</span>
          </div>
          <div v-if="session.groupRegistrations?.length" class="team-tags">
            <span v-for="group in session.groupRegistrations" :key="group.teamId">{{ group.teamName }} • {{ group.size }} joueurs • {{ group.status === 'confirmed' ? 'confirme' : 'en attente' }}</span>
          </div>
          <div class="avatar-stack">
            <ImageFallback v-for="participant in session.participants" :key="participant.name" :src="participant.avatar" :alt="participant.name" class="stack-avatar" :class="{ pending: !participant.confirmed }" />
            <div v-if="session.confirmedPlayers < session.totalPlayers" class="stack-avatar more">+{{ session.totalPlayers - session.confirmedPlayers }}</div>
          </div>
          <button class="primary-button" @click="selectedSession = session; selectedTeamId = store.teams[0]?.id ?? null">Voir les details</button>
        </div>
      </article>
    </section>

    <section v-else-if="activeTab === 'invitations'" class="content-section">
      <article v-for="invitation in store.invitations" :key="invitation.id" class="invite-card">
        <div class="invite-source">
          <ImageFallback :src="invitation.inviterAvatar" :alt="invitation.invitedBy" class="source-avatar" />
          <p><strong>{{ invitation.invitedBy }}</strong> vous invite a jouer<br /><span>{{ invitation.message }}</span></p>
        </div>
        <div class="invite-summary">
          <div class="card-title-row">
            <div class="emoji-box mini-box">{{ invitation.icon }}</div>
            <div>
              <h3>{{ invitation.sport }}</h3>
              <p class="muted small"><MapPin :size="12" /> {{ invitation.location }}</p>
            </div>
          </div>
          <div class="detail-lines compact">
            <span><Clock :size="14" />{{ invitation.date }} • {{ invitation.time }}</span>
            <span><Users :size="14" />{{ invitation.confirmedPlayers }}/{{ invitation.totalPlayers }} confirmes</span>
          </div>
        </div>
        <div class="dual-actions">
          <button :disabled="store.loading" @click="declineInvitation(invitation)">Refuser</button>
          <button class="primary" :disabled="store.loading" @click="acceptInvitation(invitation)">Accepter</button>
        </div>
      </article>
      <p v-if="store.invitations.length === 0" class="empty">Toutes les invitations ont ete traitees.</p>
    </section>

    <section v-else class="content-section">
      <div class="section-toolbar">
        <h2>Mes equipes</h2>
        <button @click="showCreateTeam = true"><Plus :size="16" /> Creer</button>
      </div>

      <article v-for="team in store.teams" :key="team.id" class="team-card">
        <div class="team-card__head">
          <div class="team-logo" :style="{ background: team.color }">{{ team.name.slice(0, 1) }}</div>
          <div>
            <h3>{{ team.name }}</h3>
            <p class="muted small">{{ team.sport }} • {{ levelLabels[team.level] }} • {{ team.city }}</p>
          </div>
          <span class="role-pill" :class="{ locked: !canManage(team) }"><ShieldCheck :size="13" />{{ roleLabel(team.currentUserRole) }}</span>
        </div>
        <div class="team-meta">
          <span>{{ team.members.filter((m) => m.status === 'active').length }} actifs</span>
          <span>{{ team.record }}</span>
          <span>{{ canManage(team) ? 'Peut accepter les matchs' : 'Lecture seule' }}</span>
        </div>
        <div class="avatar-stack team-stack">
          <ImageFallback v-for="member in team.members" :key="member.id" :src="member.avatar" :alt="member.name" class="stack-avatar" :class="{ pending: member.status === 'invited' }" />
        </div>
        <button class="secondary-button" @click="selectedTeam = team">Gerer l equipe</button>
      </article>

      <h2 class="subheading">Demandes de match</h2>
      <article v-for="match in store.teamMatchInvitations" :key="match.id" class="team-match-card" :class="{ resolved: match.status !== 'pending' }">
        <div class="invite-source">
          <ImageFallback :src="match.opponentAvatar" :alt="match.opponent" class="source-avatar" />
          <p><strong>{{ match.opponent }}</strong> propose un match<br /><span>{{ match.message }}</span></p>
        </div>
        <div class="detail-lines compact">
          <span><MapPin :size="14" />{{ match.location }}</span>
          <span><Clock :size="14" />{{ match.date }} • {{ match.time }}</span>
        </div>
        <div class="permission-note" :class="{ denied: !canManage(store.teams.find((team) => team.id === match.teamId)!) }">
          {{ canManage(store.teams.find((team) => team.id === match.teamId)!) ? 'Vous avez le role requis pour repondre.' : 'Seul le capitaine ou le coach peut accepter ce match.' }}
        </div>
        <div class="dual-actions">
          <button :disabled="store.loading || match.status !== 'pending' || !canManage(store.teams.find((team) => team.id === match.teamId)!)" @click="api.respondTeamMatch(match, 'declined')">Refuser</button>
          <button class="primary" :disabled="store.loading || match.status !== 'pending' || !canManage(store.teams.find((team) => team.id === match.teamId)!)" @click="api.respondTeamMatch(match, 'accepted')">
            {{ match.status === 'accepted' ? 'Accepte' : 'Accepter' }}
          </button>
        </div>
      </article>
    </section>

    <button class="fab" :aria-label="activeTab === 'teams' ? 'Creer une equipe' : 'Creer une session'" @click="activeTab === 'teams' ? showCreateTeam = true : showCreateModal = true"><Plus :size="28" /></button>

    <BottomSheet v-if="selectedSession" :title="`${selectedSession.sport} - ${selectedSession.date}`" @close="selectedSession = null">
      <div class="session-detail">
        <p class="muted">{{ selectedSession.notes }}</p>
        <div class="detail-lines">
          <span><MapPin :size="16" />{{ selectedSession.location }}</span>
          <span><Clock :size="16" />{{ selectedSession.date }} • {{ selectedSession.time }}</span>
          <span><Users :size="16" />{{ selectedSession.confirmedPlayers }}/{{ selectedSession.totalPlayers }} participants</span>
        </div>
        <div class="participant-list">
          <div v-for="participant in selectedSession.participants" :key="participant.name">
            <ImageFallback :src="participant.avatar" :alt="participant.name" class="tiny-avatar" />
            <span>{{ participant.name }}</span>
            <b>{{ participant.confirmed ? 'Confirme' : 'Invite' }}</b>
          </div>
        </div>
        <div class="group-register">
          <label>Inscription en groupe
            <select v-model.number="selectedTeamId">
              <option v-for="team in store.teams" :key="team.id" :value="team.id">{{ team.name }} - {{ roleLabel(team.currentUserRole) }}</option>
            </select>
          </label>
          <button class="secondary-button" :disabled="store.loading || !selectedTeamForSession" @click="registerTeam">
            Inscrire {{ selectedTeamForSession?.name ?? 'une equipe' }}
          </button>
        </div>
        <button class="primary-button tall" :disabled="store.loading || selectedSession.confirmedPlayers >= selectedSession.totalPlayers" @click="api.joinSession(selectedSession)">
          {{ selectedSession.confirmedPlayers >= selectedSession.totalPlayers ? 'Session complete' : 'Simuler une confirmation joueur' }}
        </button>
      </div>
    </BottomSheet>

    <BottomSheet v-if="selectedTeam" :title="selectedTeam.name" @close="selectedTeam = null">
      <div class="team-detail">
        <div class="permission-note" :class="{ denied: !canManage(selectedTeam) }">
          {{ canManage(selectedTeam) ? 'Votre role permet de gerer les membres et accepter les matchs.' : 'Vous etes membre: vous pouvez consulter mais pas accepter les matchs.' }}
        </div>
        <div class="participant-list">
          <div v-for="member in selectedTeam.members" :key="member.id">
            <ImageFallback :src="member.avatar" :alt="member.name" class="tiny-avatar" />
            <span>{{ member.name }}</span>
            <b>{{ roleLabel(member.role) }}{{ member.status === 'invited' ? ' - invite' : '' }}</b>
          </div>
        </div>
        <form class="sheet-form" @submit.prevent="inviteMember">
          <label>Inviter un coequipier<input v-model="memberName" :disabled="!canManage(selectedTeam)" placeholder="Nom du joueur" /></label>
          <label>Role<select v-model="memberRole" :disabled="!canManage(selectedTeam)"><option value="member">Membre</option><option value="coach">Coach</option><option value="captain">Capitaine</option></select></label>
          <button class="primary-button tall" :disabled="store.loading || !canManage(selectedTeam) || !memberName.trim()">Envoyer l invitation</button>
        </form>
      </div>
    </BottomSheet>

    <BottomSheet v-if="showCreateModal" title="Creer une activite" @close="showCreateModal = false">
      <form class="sheet-form" @submit.prevent="createSession">
        <label>Sport<select v-model="form.sport"><option>Tennis</option><option>Basketball</option><option>Football</option><option>Course</option><option>Volleyball</option><option>Padel</option></select></label>
        <label>Lieu<input v-model="form.location" type="text" placeholder="Entrer un lieu" required /></label>
        <div class="form-grid">
          <label>Date<input v-model="form.date" type="date" required /></label>
          <label>Heure<input v-model="form.time" type="time" required /></label>
        </div>
        <label>Nombre de joueurs<input v-model.number="form.players" min="2" type="number" /></label>
        <label>Notes<input v-model="form.notes" type="text" placeholder="Niveau, terrain, consignes..." /></label>
        <button class="primary-button tall" type="submit" :disabled="store.loading">Creer la session</button>
      </form>
    </BottomSheet>

    <BottomSheet v-if="showCreateTeam" title="Creer une equipe" @close="showCreateTeam = false">
      <form class="sheet-form" @submit.prevent="createTeam">
        <label>Nom de l equipe<input v-model="teamForm.name" required placeholder="Ex: North Padel Club" /></label>
        <label>Sport<select v-model="teamForm.sport"><option>Tennis</option><option>Basketball</option><option>Football</option><option>Course</option><option>Volleyball</option><option>Padel</option></select></label>
        <div class="form-grid">
          <label>Niveau<select v-model="teamForm.level"><option value="Debutant">Debutant</option><option value="Intermediaire">Intermediaire</option><option value="Avance">Avance</option></select></label>
          <label>Votre role<select v-model="teamForm.role"><option value="captain">Capitaine</option><option value="coach">Coach</option><option value="member">Membre</option></select></label>
        </div>
        <label>Ville<input v-model="teamForm.city" placeholder="Ville ou quartier" /></label>
        <button class="primary-button tall" :disabled="store.loading">Creer l equipe</button>
      </form>
    </BottomSheet>
  </main>
</template>
