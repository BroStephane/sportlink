<script setup lang="ts">
import { ArrowLeft, Search, Send, Users } from 'lucide-vue-next';
import { computed, nextTick, ref, watch } from 'vue';
import ImageFallback from '../components/ImageFallback.vue';
import { api, store, type Conversation } from '../mockApi';

const query = ref('');
const selected = ref<Conversation | null>(null);
const draft = ref('');
const threadRef = ref<HTMLElement | null>(null);
const emit = defineEmits<{ 'nav-hidden': [hidden: boolean] }>();

watch(selected, (value) => emit('nav-hidden', Boolean(value)), { immediate: true });

const conversations = computed(() => store.conversations.filter((conversation) => {
  return `${conversation.name} ${conversation.lastMessage}`.toLowerCase().includes(query.value.toLowerCase());
}));

async function openConversation(conversation: Conversation) {
  selected.value = conversation;
  conversation.unread = false;
  await nextTick();
  threadRef.value?.scrollTo({ top: threadRef.value.scrollHeight });
}

async function sendMessage() {
  const text = draft.value.trim();
  if (!text || !selected.value || store.loading) return;
  draft.value = '';
  await api.sendMessage(selected.value, text);
  await nextTick();
  threadRef.value?.scrollTo({ top: threadRef.value.scrollHeight, behavior: 'smooth' });
}
</script>

<template>
  <main v-if="!selected" class="screen">
    <section class="top-panel">
      <h1>Messages</h1>
      <label class="search-box inset">
        <Search :size="18" />
        <input v-model="query" type="search" placeholder="Rechercher une conversation" />
      </label>
    </section>

    <section class="conversation-list">
      <button v-for="conversation in conversations" :key="conversation.id" class="conversation-row" @click="openConversation(conversation)">
        <div class="conversation-avatar">
          <ImageFallback v-if="conversation.type === 'private' && conversation.avatar" :src="conversation.avatar" :alt="conversation.name" class="message-avatar" />
          <div v-else class="group-avatar">{{ conversation.icon }}<Users :size="12" /></div>
          <span v-if="conversation.unread" class="unread-dot"></span>
        </div>
        <div class="conversation-copy">
          <div><strong>{{ conversation.name }}</strong><time>{{ conversation.timestamp }}</time></div>
          <p>{{ conversation.lastMessage }} <span v-if="conversation.type === 'group'">{{ conversation.participants }} membres</span></p>
        </div>
      </button>
    </section>
    <p class="center muted small">{{ store.conversations.filter((c) => c.unread).length }} nouveaux messages</p>
  </main>

  <main v-else class="screen chat-screen">
    <section class="chat-header">
      <button class="icon-button" aria-label="Retour" @click="selected = null"><ArrowLeft :size="21" /></button>
      <div>
        <h1>{{ selected.name }}</h1>
        <p class="muted small">{{ selected.typing ? 'ecrit...' : 'Actif recemment' }}</p>
      </div>
    </section>
    <section ref="threadRef" class="message-thread">
      <div v-for="message in selected.messages" :key="message.id" :class="['bubble', message.from === 'me' ? 'me' : 'them']">
        <p>{{ message.text }}</p>
        <span>{{ message.time }}<template v-if="message.status"> • {{ message.status === 'delivered' ? 'recu' : 'envoye' }}</template></span>
      </div>
      <div v-if="selected.typing" class="typing-bubble"><i></i><i></i><i></i></div>
    </section>
    <form class="message-compose" @submit.prevent="sendMessage">
      <input v-model="draft" :disabled="store.loading" placeholder="Ecrire un message..." />
      <button aria-label="Envoyer" :disabled="store.loading || !draft.trim()"><Send :size="19" /></button>
    </form>
  </main>
</template>
