import { reactive, watch } from 'vue';

export type TabKey = 'home' | 'explore' | 'sessions' | 'messages' | 'profile';
export type Sport = 'Tennis' | 'Basketball' | 'Course' | 'Football' | 'Volleyball' | 'Padel';
export type Level = 'Debutant' | 'Intermediaire' | 'Avance';
export type TeamRole = 'captain' | 'coach' | 'member';
export const allSports: Sport[] = ['Tennis', 'Basketball', 'Course', 'Football', 'Volleyball', 'Padel'];

export type ProfileCard = {
  id: number;
  name: string;
  age: number;
  sport: Sport;
  level: Level;
  image: string;
  matchPercentage: number;
  distance: string;
  availability: string[];
  bio: string;
  status: 'new' | 'passed' | 'pending' | 'connected';
};

export type SearchPlayer = Omit<ProfileCard, 'matchPercentage' | 'bio' | 'status'> & {
  rating: number;
  status: 'available' | 'invited' | 'connected';
};

export type SearchTeam = {
  id: number;
  name: string;
  sport: Sport;
  level: Level;
  city: string;
  distance: string;
  members: number;
  record: string;
  color: string;
  status: 'available' | 'challenged';
};

export type Session = {
  id: number;
  sport: Sport;
  icon: string;
  location: string;
  mapImage: string;
  date: string;
  time: string;
  status: 'Confirmee' | 'En attente';
  participants: { name: string; avatar: string; confirmed: boolean }[];
  totalPlayers: number;
  confirmedPlayers: number;
  notes: string;
  groupRegistrations?: { teamId: number; teamName: string; size: number; status: 'pending' | 'confirmed' }[];
};

export type Invitation = {
  id: number;
  sport: Sport;
  icon: string;
  location: string;
  date: string;
  time: string;
  invitedBy: string;
  inviterAvatar: string;
  totalPlayers: number;
  confirmedPlayers: number;
  message: string;
};

export type Conversation = {
  id: number;
  type: 'private' | 'group';
  name: string;
  avatar?: string;
  icon?: string;
  participants?: number;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
  typing: boolean;
  messages: { id: number; from: 'me' | 'them'; text: string; time: string; status?: 'sent' | 'delivered' }[];
};

export type Team = {
  id: number;
  name: string;
  sport: Sport;
  level: Level;
  city: string;
  color: string;
  currentUserRole: TeamRole;
  members: { id: number; name: string; avatar: string; role: TeamRole; status: 'active' | 'invited' }[];
  record: string;
};

export type TeamMatchInvitation = {
  id: number;
  teamId: number;
  opponent: string;
  opponentAvatar: string;
  sport: Sport;
  location: string;
  date: string;
  time: string;
  message: string;
  status: 'pending' | 'accepted' | 'declined';
};

const avatarAlex = 'https://images.unsplash.com/photo-1649730699838-f9f1fd0578c7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080';
const avatarSarah = 'https://images.unsplash.com/photo-1609540204874-3f48f851636c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080';
const avatarMarcus = 'https://images.unsplash.com/photo-1665114208033-150ffe629a1e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080';
const avatarEmma = 'https://images.unsplash.com/photo-1610854847337-ad87c496d4c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080';
const avatarDavid = 'https://images.unsplash.com/photo-1615912022038-97b28fbe7ade?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080';
const courtImage = 'https://images.unsplash.com/photo-1566241121793-3e25f3586e43?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080';

export const sportIcons: Record<Sport, string> = {
  Tennis: '\uD83C\uDFBE',
  Basketball: '\uD83C\uDFC0',
  Course: '\uD83C\uDFC3',
  Football: '\u26BD',
  Volleyball: '\uD83C\uDFD0',
  Padel: '\uD83C\uDFC5',
};

export const levelLabels: Record<Level, string> = {
  Debutant: 'Debutant',
  Intermediaire: 'Intermediaire',
  Avance: 'Avance',
};

const defaultState = {
  loading: false,
  busyLabel: '',
  toast: '',
  profile: {
    name: 'Alex Martinez',
    memberSince: 'Novembre 2024',
    avatar: avatarAlex,
    bio: 'Passionne par le sport, les rencontres et les beaux matchs. Toujours partant pour une bonne session.',
    stats: [
      { label: 'Sessions', value: '47' },
      { label: 'Note', value: '4,8' },
      { label: 'Contacts', value: '32' },
    ],
    sports: [
      { name: 'Tennis' as Sport, level: 'Intermediaire' as Level, icon: sportIcons.Tennis },
      { name: 'Basketball' as Sport, level: 'Avance' as Level, icon: sportIcons.Basketball },
      { name: 'Course' as Sport, level: 'Debutant' as Level, icon: sportIcons.Course },
    ],
  },
  notifications: [
    { id: 1, title: 'Sarah a confirme la session Tennis', read: false },
    { id: 2, title: '2 invitations en attente', read: false },
  ],
  metrics: [
    { label: 'Sessions', value: '47', kind: 'primary' },
    { label: 'Sport favori', value: `Tennis ${sportIcons.Tennis}`, kind: 'white' },
    { label: 'Regularite', value: '92%', kind: 'green' },
  ],
  upcomingSessions: [
    { id: 1, sport: 'Tennis', date: '28 nov.', time: '15:00', location: 'Central Park Courts', participants: 3, icon: sportIcons.Tennis },
    { id: 2, sport: 'Basketball', date: '29 nov.', time: '18:00', location: 'Downtown Sports Center', participants: 5, icon: sportIcons.Basketball },
    { id: 3, sport: 'Course', date: '30 nov.', time: '07:00', location: 'Riverside Trail', participants: 2, icon: sportIcons.Course },
  ],
  pastActivity: [
    { id: 1, sport: 'Tennis', date: '25 nov.', location: 'Westside Courts', rating: 4.8, icon: sportIcons.Tennis },
    { id: 2, sport: 'Football', date: '23 nov.', location: 'City Stadium', rating: 4.9, icon: sportIcons.Football },
    { id: 3, sport: 'Basketball', date: '21 nov.', location: 'Community Gym', rating: 4.7, icon: sportIcons.Basketball },
  ],
  profiles: [
    { id: 1, name: 'Sarah Johnson', age: 28, sport: 'Tennis', level: 'Intermediaire', image: avatarSarah, matchPercentage: 85, distance: '2,5 km', availability: ['Soirs de semaine', 'Week-end matin'], bio: 'Cherche des partenaires reguliers pour jouer au tennis en soiree.', status: 'new' },
    { id: 2, name: 'Marcus Chen', age: 32, sport: 'Basketball', level: 'Avance', image: avatarMarcus, matchPercentage: 92, distance: '1,8 km', availability: ['Soirs de semaine', 'Week-end apres-midi'], bio: 'Joueur competitif disponible pour des matchs pickup.', status: 'new' },
    { id: 3, name: 'Emma Rodriguez', age: 26, sport: 'Course', level: 'Intermediaire', image: avatarEmma, matchPercentage: 78, distance: '3,2 km', availability: ['Week-end matin', 'Tres tot le matin'], bio: 'Prepare un semi-marathon et cherche des partenaires de course.', status: 'new' },
  ] as ProfileCard[],
  searchPlayers: [
    { id: 4, name: 'David Kim', age: 30, sport: 'Football', level: 'Intermediaire', image: avatarDavid, distance: '4,1 km', availability: ['Week-end matin'], rating: 4.7, status: 'available' },
    { id: 5, name: 'Lisa Anderson', age: 29, sport: 'Tennis', level: 'Avance', image: avatarAlex, distance: '1,5 km', availability: ['Soirs de semaine', 'Week-end matin'], rating: 4.9, status: 'available' },
  ] as SearchPlayer[],
  searchTeams: [
    { id: 301, name: 'Westside Racquets', sport: 'Tennis', level: 'Intermediaire', city: 'Manhattan', distance: '2,9 km', members: 6, record: '6V - 3D', color: '#007aff', status: 'available' },
    { id: 302, name: 'Harbor Five', sport: 'Basketball', level: 'Avance', city: 'Brooklyn', distance: '5,4 km', members: 9, record: '10V - 4D', color: '#ff9500', status: 'available' },
    { id: 303, name: 'North Padel Club', sport: 'Padel', level: 'Debutant', city: 'Queens', distance: '3,7 km', members: 5, record: '2V - 1D', color: '#5856d6', status: 'available' },
    { id: 304, name: 'Riverside Runners', sport: 'Course', level: 'Intermediaire', city: 'Upper West Side', distance: '1,2 km', members: 18, record: '12 sorties', color: '#34c759', status: 'available' },
  ] as SearchTeam[],
  sessions: [
    { id: 1, sport: 'Tennis', icon: sportIcons.Tennis, location: 'Central Park Courts', mapImage: courtImage, date: '28 nov.', time: '15:00', status: 'Confirmee', participants: [{ name: 'Vous', avatar: avatarAlex, confirmed: true }, { name: 'Sarah', avatar: avatarSarah, confirmed: true }, { name: 'Mike', avatar: avatarEmma, confirmed: true }], totalPlayers: 4, confirmedPlayers: 3, notes: 'Court 4 reserve. Arriver 10 minutes avant.' },
    { id: 2, sport: 'Basketball', icon: sportIcons.Basketball, location: 'Downtown Sports Center', mapImage: courtImage, date: '29 nov.', time: '18:00', status: 'En attente', participants: [{ name: 'Vous', avatar: avatarAlex, confirmed: true }, { name: 'Marcus', avatar: avatarMarcus, confirmed: true }, { name: 'Emma', avatar: avatarEmma, confirmed: false }, { name: 'David', avatar: avatarDavid, confirmed: false }], totalPlayers: 8, confirmedPlayers: 4, notes: 'Besoin de 4 joueurs supplementaires pour confirmer le terrain.' },
  ] as Session[],
  teams: [
    {
      id: 101,
      name: 'Central Aces',
      sport: 'Tennis',
      level: 'Intermediaire',
      city: 'New York',
      color: '#007aff',
      currentUserRole: 'captain',
      record: '8V - 2D',
      members: [
        { id: 1, name: 'Alex Martinez', avatar: avatarAlex, role: 'captain', status: 'active' },
        { id: 2, name: 'Sarah Johnson', avatar: avatarSarah, role: 'member', status: 'active' },
        { id: 3, name: 'Emma Rodriguez', avatar: avatarEmma, role: 'member', status: 'active' },
      ],
    },
    {
      id: 102,
      name: 'Downtown Hoopers',
      sport: 'Basketball',
      level: 'Avance',
      city: 'Brooklyn',
      color: '#ff9500',
      currentUserRole: 'member',
      record: '5V - 4D',
      members: [
        { id: 1, name: 'Alex Martinez', avatar: avatarAlex, role: 'member', status: 'active' },
        { id: 4, name: 'Marcus Chen', avatar: avatarMarcus, role: 'captain', status: 'active' },
        { id: 5, name: 'David Kim', avatar: avatarDavid, role: 'coach', status: 'active' },
      ],
    },
  ] as Team[],
  teamMatchInvitations: [
    { id: 201, teamId: 101, opponent: 'Westside Racquets', opponentAvatar: avatarDavid, sport: 'Tennis', location: 'Westside Courts', date: '4 dec.', time: '19:00', message: 'Double amical, format 2 sets gagnants.', status: 'pending' },
    { id: 202, teamId: 102, opponent: 'Harbor Five', opponentAvatar: avatarMarcus, sport: 'Basketball', location: 'Harbor Gym', date: '6 dec.', time: '20:30', message: 'Match 5v5, arbitre reserve.', status: 'pending' },
  ] as TeamMatchInvitation[],
  invitations: [
    { id: 3, sport: 'Course', icon: sportIcons.Course, location: 'Riverside Trail', date: '30 nov.', time: '07:00', invitedBy: 'Emma Rodriguez', inviterAvatar: avatarEmma, totalPlayers: 5, confirmedPlayers: 2, message: 'Sortie tranquille de 8 km, rythme conversation.' },
    { id: 4, sport: 'Football', icon: sportIcons.Football, location: 'City Stadium', date: '2 dec.', time: '17:00', invitedBy: 'David Kim', inviterAvatar: avatarDavid, totalPlayers: 12, confirmedPlayers: 8, message: 'Match amical, il manque encore quelques joueurs.' },
  ] as Invitation[],
  conversations: [
    { id: 1, type: 'private', name: 'Sarah Johnson', avatar: avatarSarah, lastMessage: 'A demain sur le court !', timestamp: '2 min', unread: true, typing: false, messages: [{ id: 1, from: 'them', text: 'On confirme pour demain ?', time: '14:20' }, { id: 2, from: 'me', text: 'Oui, parfait pour 15h.', time: '14:21', status: 'delivered' }, { id: 3, from: 'them', text: 'A demain sur le court !', time: '14:22' }] },
    { id: 2, type: 'group', name: 'Basketball Squad', icon: sportIcons.Basketball, participants: 5, lastMessage: 'Marcus : qui apporte le ballon ?', timestamp: '15 min', unread: true, typing: false, messages: [{ id: 4, from: 'them', text: 'Qui apporte le ballon ?', time: '13:58' }] },
    { id: 3, type: 'private', name: 'Marcus Chen', avatar: avatarMarcus, lastMessage: "Super match aujourd'hui !", timestamp: '1 h', unread: false, typing: false, messages: [{ id: 5, from: 'them', text: "Super match aujourd'hui !", time: '12:10' }] },
    { id: 4, type: 'group', name: 'Groupe Tennis - 28 nov.', icon: sportIcons.Tennis, participants: 4, lastMessage: 'Vous : confirme pour 15h', timestamp: '2 h', unread: false, typing: false, messages: [{ id: 6, from: 'me', text: 'Confirme pour 15h.', time: '11:05', status: 'delivered' }] },
    { id: 5, type: 'private', name: 'Emma Rodriguez', avatar: avatarEmma, lastMessage: 'Merci pour les conseils course !', timestamp: '3 h', unread: false, typing: false, messages: [{ id: 7, from: 'them', text: 'Merci pour les conseils course !', time: '10:00' }] },
  ] as Conversation[],
};

type AppState = typeof defaultState;

function restore(): AppState {
  try {
    const saved = localStorage.getItem('sportlink-poc-state');
    if (!saved) return structuredClone(defaultState);
    return { ...structuredClone(defaultState), ...JSON.parse(saved), loading: false, busyLabel: '', toast: '' };
  } catch {
    return structuredClone(defaultState);
  }
}

export const store = reactive(restore());

watch(
  store,
  (value) => {
    const { loading, busyLabel, toast, ...persisted } = value;
    localStorage.setItem('sportlink-poc-state', JSON.stringify(persisted));
  },
  { deep: true },
);

export function showToast(message: string) {
  store.toast = message;
  window.setTimeout(() => {
    if (store.toast === message) store.toast = '';
  }, 2400);
}

async function network<T>(label: string, action: () => T): Promise<T> {
  store.loading = true;
  store.busyLabel = label;
  await new Promise((resolve) => window.setTimeout(resolve, 520 + Math.random() * 520));
  const result = action();
  store.loading = false;
  store.busyLabel = '';
  return result;
}

function nowTime() {
  return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date());
}

function ensureConversation(profile: Pick<ProfileCard | SearchPlayer, 'id' | 'name' | 'image'>) {
  let conversation = store.conversations.find((item) => item.name === profile.name);
  if (!conversation) {
    conversation = {
      id: Date.now(),
      type: 'private',
      name: profile.name,
      avatar: profile.image,
      lastMessage: 'Connexion acceptee. Vous pouvez organiser une session.',
      timestamp: 'maintenant',
      unread: false,
      typing: false,
      messages: [
        { id: Date.now() + 1, from: 'them', text: 'Salut Alex, ravi de se connecter sur SportLink.', time: nowTime() },
      ],
    };
    store.conversations.unshift(conversation);
  }
  return conversation;
}

export const api = {
  resetDemo() {
    localStorage.removeItem('sportlink-poc-state');
    Object.assign(store, restore());
    showToast('Demo reinitialisee');
  },

  markNotificationsRead() {
    return network('Synchronisation des notifications', () => {
      store.notifications.forEach((item) => (item.read = true));
      showToast('Notifications marquees comme lues');
    });
  },

  passProfile(profile: ProfileCard) {
    return network('Mise a jour des suggestions', () => {
      profile.status = 'passed';
      showToast(`${profile.name} retire des suggestions`);
    });
  },

  connectProfile(profile: ProfileCard) {
    return network('Envoi de la demande', () => {
      profile.status = 'connected';
      const conversation = ensureConversation(profile);
      conversation.lastMessage = 'Connexion acceptee. Proposez une session quand vous voulez.';
      conversation.timestamp = 'maintenant';
      showToast(`Vous etes connecte avec ${profile.name}`);
    });
  },

  invitePlayer(player: SearchPlayer) {
    return network('Invitation du joueur', () => {
      player.status = 'invited';
      const conversation = ensureConversation(player);
      conversation.messages.push({ id: Date.now(), from: 'me', text: `Salut ${player.name.split(' ')[0]}, disponible pour une session ${player.sport} cette semaine ?`, time: nowTime(), status: 'delivered' });
      conversation.lastMessage = 'Vous : invitation envoyee';
      conversation.timestamp = 'maintenant';
      showToast(`Invitation envoyee a ${player.name}`);
    });
  },

  acceptInvitation(invitation: Invitation) {
    return network('Confirmation de la participation', () => {
      store.invitations = store.invitations.filter((item) => item.id !== invitation.id);
      store.sessions.unshift({
        id: Date.now(),
        sport: invitation.sport,
        icon: invitation.icon,
        location: invitation.location,
        mapImage: courtImage,
        date: invitation.date,
        time: invitation.time,
        status: 'Confirmee',
        participants: [
          { name: 'Vous', avatar: store.profile.avatar, confirmed: true },
          { name: invitation.invitedBy, avatar: invitation.inviterAvatar, confirmed: true },
        ],
        totalPlayers: invitation.totalPlayers,
        confirmedPlayers: invitation.confirmedPlayers + 1,
        notes: invitation.message,
      });
      ensureConversation({ id: invitation.id, name: invitation.invitedBy, image: invitation.inviterAvatar });
      showToast('Invitation acceptee et session ajoutee');
    });
  },

  declineInvitation(invitation: Invitation) {
    return network('Mise a jour de l invitation', () => {
      store.invitations = store.invitations.filter((item) => item.id !== invitation.id);
      showToast('Invitation refusee');
    });
  },

  createSession(input: { sport: Sport; location: string; date: string; time: string; players: number; notes: string }) {
    return network('Creation de la session', () => {
      const session: Session = {
        id: Date.now(),
        sport: input.sport,
        icon: sportIcons[input.sport],
        location: input.location || 'Lieu a confirmer',
        mapImage: courtImage,
        date: input.date || 'A planifier',
        time: input.time || '--:--',
        status: 'En attente',
        participants: [{ name: 'Vous', avatar: store.profile.avatar, confirmed: true }],
        totalPlayers: Number(input.players) || 2,
        confirmedPlayers: 1,
        notes: input.notes || 'Session creee depuis le POC.',
      };
      store.sessions.unshift(session);
      store.upcomingSessions.unshift({ id: session.id, sport: session.sport, date: session.date, time: session.time, location: session.location, participants: session.confirmedPlayers, icon: session.icon });
      showToast('Session creee et visible dans votre planning');
    });
  },

  joinSession(session: Session) {
    return network('Confirmation de la place', () => {
      if (session.confirmedPlayers < session.totalPlayers) {
        session.confirmedPlayers += 1;
        session.participants.push({ name: 'Nouveau joueur', avatar: avatarDavid, confirmed: true });
      }
      if (session.confirmedPlayers >= session.totalPlayers) session.status = 'Confirmee';
      showToast('Liste des participants mise a jour');
    });
  },

  sendMessage(conversation: Conversation, text: string) {
    return network('Envoi du message', () => {
      conversation.messages.push({ id: Date.now(), from: 'me', text, time: nowTime(), status: 'sent' });
      conversation.lastMessage = `Vous : ${text}`;
      conversation.timestamp = 'maintenant';
      window.setTimeout(() => {
        const last = conversation.messages[conversation.messages.length - 1];
        if (last?.from === 'me') last.status = 'delivered';
        conversation.typing = true;
      }, 400);
      window.setTimeout(() => {
        conversation.typing = false;
        conversation.messages.push({ id: Date.now() + 1, from: 'them', text: 'Parfait, je regarde mes dispos et je te confirme.', time: nowTime() });
        conversation.lastMessage = 'Parfait, je regarde mes dispos et je te confirme.';
        conversation.timestamp = 'maintenant';
        conversation.unread = true;
      }, 1500);
    });
  },

  addSport(sport: Sport, level: Level) {
    return network('Enregistrement du sport', () => {
      if (!store.profile.sports.some((item) => item.name === sport)) {
        store.profile.sports.push({ name: sport, level, icon: sportIcons[sport] });
      }
      showToast('Profil sportif mis a jour');
    });
  },

  updateSport(previousSport: Sport, input: { sport: Sport; level: Level }) {
    return network('Mise a jour du sport', () => {
      const current = store.profile.sports.find((item) => item.name === previousSport);
      if (!current) return;
      const duplicate = store.profile.sports.some((item) => item.name === input.sport && item.name !== previousSport);
      if (duplicate) {
        showToast('Ce sport existe deja dans votre profil');
        return;
      }
      current.name = input.sport;
      current.level = input.level;
      current.icon = sportIcons[input.sport];
      store.metrics[1].value = `${store.profile.sports[0]?.name ?? input.sport} ${store.profile.sports[0]?.icon ?? sportIcons[input.sport]}`;
      showToast('Sport modifie dans le profil');
    });
  },

  removeSport(sport: Sport) {
    return network('Suppression du sport', () => {
      if (store.profile.sports.length <= 1) {
        showToast('Gardez au moins un sport actif');
        return;
      }
      store.profile.sports = store.profile.sports.filter((item) => item.name !== sport);
      store.metrics[1].value = `${store.profile.sports[0].name} ${store.profile.sports[0].icon}`;
      showToast(`${sport} retire du profil`);
    });
  },

  challengeSearchTeam(team: SearchTeam) {
    return network('Envoi de la demande de match', () => {
      team.status = 'challenged';
      const ownerTeam = store.teams.find((item) => item.sport === team.sport && ['captain', 'coach'].includes(item.currentUserRole)) ?? store.teams.find((item) => ['captain', 'coach'].includes(item.currentUserRole));
      store.conversations.unshift({
        id: Date.now(),
        type: 'group',
        name: `${ownerTeam?.name ?? 'Votre equipe'} x ${team.name}`,
        icon: sportIcons[team.sport],
        participants: team.members + (ownerTeam?.members.length ?? 1),
        lastMessage: 'Demande de match envoyee.',
        timestamp: 'maintenant',
        unread: false,
        typing: false,
        messages: [{ id: Date.now() + 1, from: 'me', text: `Bonjour ${team.name}, partants pour un match ${team.sport} cette semaine ?`, time: nowTime(), status: 'delivered' }],
      });
      showToast(`Demande envoyee a ${team.name}`);
    });
  },

  createTeam(input: { name: string; sport: Sport; level: Level; city: string; role: TeamRole }) {
    return network('Creation de l equipe', () => {
      const team: Team = {
        id: Date.now(),
        name: input.name,
        sport: input.sport,
        level: input.level,
        city: input.city || 'Ville a definir',
        color: input.sport === 'Basketball' ? '#ff9500' : input.sport === 'Football' ? '#34c759' : '#007aff',
        currentUserRole: input.role,
        record: '0V - 0D',
        members: [{ id: 1, name: store.profile.name, avatar: store.profile.avatar, role: input.role, status: 'active' }],
      };
      store.teams.unshift(team);
      store.conversations.unshift({
        id: Date.now() + 1,
        type: 'group',
        name: team.name,
        icon: sportIcons[team.sport],
        participants: 1,
        lastMessage: 'Equipe creee. Invitez vos coequipiers.',
        timestamp: 'maintenant',
        unread: false,
        typing: false,
        messages: [{ id: Date.now() + 2, from: 'them', text: `Bienvenue dans ${team.name}.`, time: nowTime() }],
      });
      showToast(`${team.name} est prete`);
    });
  },

  inviteTeamMember(team: Team, name: string, role: TeamRole) {
    return network('Invitation du coequipier', () => {
      team.members.push({ id: Date.now(), name, avatar: avatarSarah, role, status: 'invited' });
      showToast(`${name} invite dans ${team.name}`);
    });
  },

  registerTeamToSession(session: Session, team: Team) {
    return network('Inscription du groupe', () => {
      session.groupRegistrations = session.groupRegistrations ?? [];
      if (!session.groupRegistrations.some((item) => item.teamId === team.id)) {
        const size = team.members.filter((member) => member.status === 'active').length;
        session.groupRegistrations.push({ teamId: team.id, teamName: team.name, size, status: 'pending' });
        session.participants.push({ name: team.name, avatar: store.profile.avatar, confirmed: false });
        showToast(`${team.name} inscrit en attente de validation`);
      } else {
        showToast('Cette equipe est deja inscrite');
      }
    });
  },

  respondTeamMatch(invitation: TeamMatchInvitation, decision: 'accepted' | 'declined') {
    const team = store.teams.find((item) => item.id === invitation.teamId);
    return network(decision === 'accepted' ? 'Acceptation du match' : 'Refus du match', () => {
      if (!team || !['captain', 'coach'].includes(team.currentUserRole)) {
        showToast('Action reservee au capitaine ou au coach');
        return;
      }
      invitation.status = decision;
      if (decision === 'accepted') {
        store.sessions.unshift({
          id: Date.now(),
          sport: invitation.sport,
          icon: sportIcons[invitation.sport],
          location: invitation.location,
          mapImage: courtImage,
          date: invitation.date,
          time: invitation.time,
          status: 'Confirmee',
          participants: [
            { name: team.name, avatar: store.profile.avatar, confirmed: true },
            { name: invitation.opponent, avatar: invitation.opponentAvatar, confirmed: true },
          ],
          totalPlayers: Math.max(2, team.members.length * 2),
          confirmedPlayers: team.members.length,
          notes: `Match equipe accepte contre ${invitation.opponent}. ${invitation.message}`,
          groupRegistrations: [{ teamId: team.id, teamName: team.name, size: team.members.length, status: 'confirmed' }],
        });
        showToast(`Match accepte pour ${team.name}`);
      } else {
        showToast(`Match refuse pour ${team.name}`);
      }
    });
  },
};

export const mockDelay = (message?: string) => network('Chargement', () => message && showToast(message));

