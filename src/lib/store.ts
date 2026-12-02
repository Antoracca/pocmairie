/* ==========================================================================
   « Back-end » simulé du POC, tout est stocké dans le navigateur
   (localStorage). Même API que celle qu'exposera la future API REST :
   remplacer ce fichier par des appels fetch() suffira.
   ========================================================================== */

export type Commune = 'bangui' | 'bimbo';

export type Statut =
  | 'soumise'
  | 'paiement_attente'
  | 'en_instruction'
  | 'a_completer'
  | 'validee'
  | 'prete'
  | 'delivree'
  | 'rejetee';

export const STATUTS: Record<Statut, { label: string; tone: string; desc: string; step: number }> = {
  soumise: { label: 'Soumise', tone: 'info', desc: 'Votre demande a bien été reçue par la mairie.', step: 1 },
  paiement_attente: { label: 'Paiement attendu', tone: 'warning', desc: 'Réglez les frais pour lancer le traitement.', step: 1 },
  en_instruction: { label: 'En traitement', tone: 'info', desc: 'Un agent vérifie votre dossier.', step: 2 },
  a_completer: { label: 'À compléter', tone: 'warning', desc: 'Une pièce est manquante ou illisible.', step: 2 },
  validee: { label: 'Validée', tone: 'success', desc: 'Dossier validé, document en cours d’édition.', step: 3 },
  prete: { label: 'Prête à retirer', tone: 'success', desc: 'Votre document vous attend au guichet indiqué.', step: 4 },
  delivree: { label: 'Délivrée', tone: 'neutral', desc: 'Document remis. Merci d’avoir utilisé le portail.', step: 5 },
  rejetee: { label: 'Rejetée', tone: 'danger', desc: 'La demande n’a pas pu aboutir. Voir le motif.', step: 2 },
};

export const ETAPES = ['Soumise', 'En traitement', 'Validée', 'Prête', 'Délivrée'];

export interface User {
  id: string;
  prenom: string;
  nom: string;
  telephone: string;
  email?: string;
  commune: Commune;
  arrondissement?: string;
  quartier?: string;
  dateNaissance?: string;
  lieuNaissance?: string;
  nin?: string;
  pwd: string;
  createdAt: string;
}

export interface Evenement {
  statut: Statut;
  date: string;
  note?: string;
  agent?: string;
}

export interface Demande {
  ref: string;
  serviceId: string;
  serviceTitre: string;
  categorie: string;
  userId: string | null;
  demandeur: { nom: string; telephone: string };
  commune: Commune;
  arrondissement?: string;
  statut: Statut;
  historique: Evenement[];
  donnees: Record<string, string>;
  pieces: string[];
  paiement: { mode: string; montant: number; statut: 'paye' | 'attente' | 'gratuit'; reference?: string };
  retrait: { mode: string; lieu: string };
  createdAt: string;
  updatedAt: string;
  codeVerification?: string;
}

export interface Notification {
  id: string;
  userId: string;
  titre: string;
  message: string;
  date: string;
  lu: boolean;
  lien?: string;
  canal: 'sms' | 'app';
}

export interface Signalement {
  ref: string;
  type: string;
  description: string;
  commune: Commune;
  quartier?: string;
  lat?: number;
  lon?: number;
  userId: string | null;
  statut: 'recu' | 'pris_en_charge' | 'resolu';
  date: string;
  votes: number;
}

export interface RendezVous {
  ref: string;
  userId: string;
  motif: string;
  lieu: string;
  date: string;
  creneau: string;
  statut: 'confirme' | 'annule';
}

const K = {
  version: 'mb:version',
  users: 'mb:users',
  session: 'mb:session',
  demandes: 'mb:demandes',
  notifs: 'mb:notifs',
  signalements: 'mb:signalements',
  rdv: 'mb:rdv',
  commune: 'mb:commune',
  counter: 'mb:counter',
};
const SEED_VERSION = '3';

const isBrowser = () => typeof window !== 'undefined' && typeof localStorage !== 'undefined';

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, value: T) {
  if (!isBrowser()) return;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent('mb:change', { detail: key }));
}

const enc = (s: string) => (isBrowser() ? btoa(unescape(encodeURIComponent('mb#' + s))) : s);
const uid = () => Math.random().toString(36).slice(2, 10);
const nowIso = () => new Date().toISOString();
const daysAgo = (d: number, h = 0) => new Date(Date.now() - d * 864e5 - h * 36e5).toISOString();

export const DEMO = { telephone: '72000000', motDePasse: 'demo2026' };

/* ---------------- Amorçage des données de démonstration ---------------- */
function seed() {
  const demoUser: User = {
    id: 'u-demo',
    prenom: 'Grâce',
    nom: 'Ndoyama',
    telephone: DEMO.telephone,
    email: 'grace.ndoyama@exemple.cf',
    commune: 'bangui',
    arrondissement: '4e arrondissement',
    quartier: 'Boy-Rabé',
    dateNaissance: '1994-03-12',
    lieuNaissance: 'Bangui',
    nin: 'CF-1994-0312-4471',
    pwd: enc(DEMO.motDePasse),
    createdAt: daysAgo(120),
  };

  const mk = (
    ref: string,
    serviceId: string,
    serviceTitre: string,
    categorie: string,
    statut: Statut,
    hist: [Statut, number, string?][],
    montant: number,
    extra: Partial<Demande> = {},
  ): Demande => ({
    ref,
    serviceId,
    serviceTitre,
    categorie,
    userId: 'u-demo',
    demandeur: { nom: 'Grâce Ndoyama', telephone: DEMO.telephone },
    commune: 'bangui',
    arrondissement: '4e arrondissement',
    statut,
    historique: hist.map(([s, d, note]) => ({
      statut: s,
      date: daysAgo(d, 3),
      note,
      agent: s === 'soumise' ? undefined : 'Service de l’état civil',
    })),
    donnees: {},
    pieces: ['Pièce d’identité.jpg'],
    paiement: { mode: montant ? 'Orange Money' : 'Gratuit', montant, statut: montant ? 'paye' : 'gratuit', reference: montant ? 'OM' + Math.floor(1e8 + Math.random() * 9e8) : undefined },
    retrait: { mode: 'Guichet', lieu: 'Mairie du 4e arrondissement' },
    createdAt: daysAgo(hist[0][1], 3),
    updatedAt: daysAgo(hist[hist.length - 1][1], 3),
    codeVerification: ref.replace(/-/g, '').slice(-6) + 'X9',
    ...extra,
  });

  const demandes: Demande[] = [
    mk('BG-2026-018243', 'copie-integrale-acte-naissance', 'Copie intégrale d’acte de naissance', 'etat-civil', 'prete', [
      ['soumise', 3],
      ['en_instruction', 2, 'Registre de 1994 retrouvé'],
      ['validee', 1],
      ['prete', 0, 'Disponible au guichet 2, se munir de la pièce d’identité'],
    ], 1000),
    mk('BG-2026-017902', 'certificat-de-residence', 'Certificat de résidence', 'etat-civil', 'en_instruction', [
      ['soumise', 1],
      ['en_instruction', 0, 'Vérification auprès du chef de quartier de Boy-Rabé'],
    ], 1500),
    mk('BG-2026-016655', 'legalisation-signature', 'Légalisation de signature', 'etat-civil', 'a_completer', [
      ['soumise', 6],
      ['en_instruction', 5],
      ['a_completer', 4, 'La copie de la pièce d’identité est illisible. Merci de la renvoyer.'],
    ], 500),
    mk('BG-2026-011870', 'patente', 'Patente (contribution des patentes)', 'fiscalite', 'delivree', [
      ['soumise', 40],
      ['en_instruction', 38],
      ['validee', 35],
      ['prete', 34],
      ['delivree', 30, 'Remis en main propre'],
    ], 25000, { retrait: { mode: 'Guichet', lieu: 'Hôtel de ville, Recettes municipales' } }),
  ];

  // Un dossier public (sans compte) pour tester le suivi par numéro
  demandes.push({
    ...mk('BG-2026-020114', 'copie-acte-mariage', 'Copie d’acte de mariage', 'etat-civil', 'en_instruction', [
      ['soumise', 2],
      ['en_instruction', 1],
    ], 1000),
    userId: null,
    demandeur: { nom: 'Jean-Baptiste Kossi', telephone: '75123456' },
    arrondissement: '1er arrondissement',
  });

  const notifs: Notification[] = [
    { id: uid(), userId: 'u-demo', titre: 'Document prêt', message: 'Votre copie d’acte de naissance BG-2026-018243 est prête au guichet 2 de la mairie du 4e.', date: daysAgo(0, 1), lu: false, lien: '/mon-espace/demande?ref=BG-2026-018243', canal: 'sms' },
    { id: uid(), userId: 'u-demo', titre: 'Pièce à compléter', message: 'Dossier BG-2026-016655 : la copie de votre pièce d’identité est illisible.', date: daysAgo(4), lu: false, lien: '/mon-espace/demande?ref=BG-2026-016655', canal: 'sms' },
    { id: uid(), userId: 'u-demo', titre: 'Campagne de salubrité', message: 'Grand nettoyage du 4e arrondissement samedi 7h à 11h. Participez !', date: daysAgo(5), lu: true, canal: 'app' },
  ];

  const signalements: Signalement[] = [
    { ref: 'SG-4821', type: 'Dépôt d’ordures sauvage', description: 'Tas d’ordures qui bloque le caniveau devant l’école.', commune: 'bangui', quartier: 'Boy-Rabé', lat: 4.3946, lon: 18.5452, userId: 'u-demo', statut: 'pris_en_charge', date: daysAgo(2), votes: 23 },
    { ref: 'SG-4807', type: 'Nid-de-poule / voirie', description: 'Grand trou sur l’avenue, dangereux pour les taxis-motos.', commune: 'bangui', quartier: 'Combattant', lat: 4.4067, lon: 18.5277, userId: null, statut: 'recu', date: daysAgo(3), votes: 41 },
    { ref: 'SG-4790', type: 'Éclairage public en panne', description: 'Lampadaires éteints depuis 2 semaines.', commune: 'bangui', quartier: 'Centre-ville', lat: 4.3647, lon: 18.5846, userId: null, statut: 'resolu', date: daysAgo(9), votes: 12 },
    { ref: 'SG-4776', type: 'Caniveau bouché / inondation', description: 'Eau stagnante après chaque pluie.', commune: 'bimbo', quartier: 'Bimbo centre', lat: 4.3305, lon: 18.5205, userId: null, statut: 'pris_en_charge', date: daysAgo(6), votes: 30 },
  ];

  const rdv: RendezVous[] = [
    { ref: 'RV-3391', userId: 'u-demo', motif: 'Retrait de document', lieu: 'Mairie du 4e arrondissement', date: daysAgo(-2), creneau: '09:30', statut: 'confirme' },
  ];

  write(K.users, [demoUser]);
  write(K.demandes, demandes);
  write(K.notifs, notifs);
  write(K.signalements, signalements);
  write(K.rdv, rdv);
  write(K.counter, 20114);
  localStorage.setItem(K.version, SEED_VERSION);
}

export function ensureSeed() {
  if (!isBrowser()) return;
  if (localStorage.getItem(K.version) !== SEED_VERSION) seed();
}

export function resetDemo() {
  if (!isBrowser()) return;
  Object.values(K).forEach((k) => localStorage.removeItem(k));
  seed();
}

/* ---------------- Commune active ---------------- */
export function getCommune(): Commune {
  return read<Commune>(K.commune, 'bangui');
}
export function setCommune(c: Commune) {
  write(K.commune, c);
}

/* ---------------- Comptes & session ---------------- */
export function currentUser(): User | null {
  ensureSeed();
  const id = read<string | null>(K.session, null);
  if (!id) return null;
  return read<User[]>(K.users, []).find((u) => u.id === id) ?? null;
}

export function normalisePhone(p: string) {
  return p.replace(/\D/g, '').replace(/^236/, '');
}

export function login(telephone: string, motDePasse: string): { ok: true; user: User } | { ok: false; error: string } {
  ensureSeed();
  const tel = normalisePhone(telephone);
  const user = read<User[]>(K.users, []).find((u) => u.telephone === tel);
  if (!user) return { ok: false, error: 'Aucun compte n’est associé à ce numéro.' };
  if (user.pwd !== enc(motDePasse)) return { ok: false, error: 'Mot de passe incorrect.' };
  write(K.session, user.id);
  return { ok: true, user };
}

export function phoneExists(telephone: string) {
  ensureSeed();
  const tel = normalisePhone(telephone);
  return read<User[]>(K.users, []).some((u) => u.telephone === tel);
}

export function register(data: Omit<User, 'id' | 'pwd' | 'createdAt'> & { motDePasse: string }): User {
  ensureSeed();
  const users = read<User[]>(K.users, []);
  const { motDePasse, ...rest } = data;
  const user: User = { ...rest, telephone: normalisePhone(rest.telephone), id: 'u-' + uid(), pwd: enc(motDePasse), createdAt: nowIso() };
  users.push(user);
  write(K.users, users);
  write(K.session, user.id);
  pushNotif(user.id, 'Bienvenue sur Mairie Connect', 'Votre compte citoyen est actif. Vous pouvez faire vos démarches en ligne.', 'app');
  return user;
}

export function updateUser(patch: Partial<User>) {
  const me = currentUser();
  if (!me) return;
  const users = read<User[]>(K.users, []).map((u) => (u.id === me.id ? { ...u, ...patch } : u));
  write(K.users, users);
}

export function logout() {
  write(K.session, null);
}

/* ---------------- Demandes ---------------- */
function nextRef(commune: Commune) {
  const n = read<number>(K.counter, 20114) + 1 + Math.floor(Math.random() * 7);
  write(K.counter, n);
  return `${commune === 'bimbo' ? 'BM' : 'BG'}-${new Date().getFullYear()}-${String(n).padStart(6, '0')}`;
}

export function listDemandes(userId?: string): Demande[] {
  ensureSeed();
  const all = read<Demande[]>(K.demandes, []);
  return (userId ? all.filter((d) => d.userId === userId) : all).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getDemande(ref: string): Demande | null {
  ensureSeed();
  const r = ref.trim().toUpperCase();
  return read<Demande[]>(K.demandes, []).find((d) => d.ref === r) ?? null;
}

export function createDemande(input: {
  serviceId: string;
  serviceTitre: string;
  categorie: string;
  commune: Commune;
  arrondissement?: string;
  demandeur: { nom: string; telephone: string };
  donnees: Record<string, string>;
  pieces: string[];
  paiement: Demande['paiement'];
  retrait: Demande['retrait'];
}): Demande {
  ensureSeed();
  const me = currentUser();
  const ref = nextRef(input.commune);
  const d: Demande = {
    ...input,
    ref,
    userId: me?.id ?? null,
    statut: input.paiement.statut === 'attente' ? 'paiement_attente' : 'soumise',
    historique: [{ statut: 'soumise', date: nowIso(), note: input.paiement.statut === 'paye' ? `Paiement reçu (${input.paiement.mode})` : input.paiement.statut === 'attente' ? 'Paiement à effectuer au guichet' : undefined }],
    createdAt: nowIso(),
    updatedAt: nowIso(),
    codeVerification: Math.random().toString(36).slice(2, 10).toUpperCase(),
  };
  const all = read<Demande[]>(K.demandes, []);
  all.push(d);
  write(K.demandes, all);
  if (me) pushNotif(me.id, 'Demande reçue', `Votre demande « ${d.serviceTitre} » (${ref}) a bien été enregistrée.`, 'sms', `/mon-espace/demande?ref=${ref}`);
  return d;
}

/** Fait avancer un dossier d'une étape (simulation du travail de l'agent). */
export function simulerAvancement(ref: string): Demande | null {
  const all = read<Demande[]>(K.demandes, []);
  const d = all.find((x) => x.ref === ref);
  if (!d) return null;
  const order: Statut[] = ['soumise', 'en_instruction', 'validee', 'prete', 'delivree'];
  let next: Statut;
  if (d.statut === 'a_completer' || d.statut === 'paiement_attente') next = 'en_instruction';
  else {
    const i = order.indexOf(d.statut);
    if (i < 0 || i >= order.length - 1) return d;
    next = order[i + 1];
  }
  const notes: Partial<Record<Statut, string>> = {
    en_instruction: 'Dossier pris en charge par un agent',
    validee: 'Vérification terminée, document en cours de signature',
    prete: `Disponible : ${d.retrait.lieu}`,
    delivree: 'Document remis au demandeur',
  };
  d.statut = next;
  d.updatedAt = nowIso();
  d.historique.push({ statut: next, date: nowIso(), note: notes[next], agent: 'Agent municipal' });
  write(K.demandes, all);
  if (d.userId) pushNotif(d.userId, STATUTS[next].label, `${d.serviceTitre} (${d.ref}) : ${STATUTS[next].desc}`, 'sms', `/mon-espace/demande?ref=${d.ref}`);
  return d;
}

export function completerPiece(ref: string, fichier: string) {
  const all = read<Demande[]>(K.demandes, []);
  const d = all.find((x) => x.ref === ref);
  if (!d) return;
  d.pieces.push(fichier);
  d.statut = 'en_instruction';
  d.updatedAt = nowIso();
  d.historique.push({ statut: 'en_instruction', date: nowIso(), note: `Pièce ajoutée : ${fichier}` });
  write(K.demandes, all);
}

export function verifierDocument(code: string): Demande | null {
  ensureSeed();
  const c = code.trim().toUpperCase();
  return read<Demande[]>(K.demandes, []).find((d) => (d.codeVerification === c || d.ref === c) && ['validee', 'prete', 'delivree'].includes(d.statut)) ?? null;
}

/* ---------------- Notifications ---------------- */
export function pushNotif(userId: string, titre: string, message: string, canal: 'sms' | 'app' = 'app', lien?: string) {
  const all = read<Notification[]>(K.notifs, []);
  all.unshift({ id: uid(), userId, titre, message, date: nowIso(), lu: false, lien, canal });
  write(K.notifs, all);
}
export function listNotifs(userId: string) {
  ensureSeed();
  return read<Notification[]>(K.notifs, []).filter((n) => n.userId === userId);
}
export function markAllRead(userId: string) {
  write(
    K.notifs,
    read<Notification[]>(K.notifs, []).map((n) => (n.userId === userId ? { ...n, lu: true } : n)),
  );
}

/* ---------------- Signalements ---------------- */
export function listSignalements(): Signalement[] {
  ensureSeed();
  return read<Signalement[]>(K.signalements, []).sort((a, b) => b.date.localeCompare(a.date));
}
export function createSignalement(s: Omit<Signalement, 'ref' | 'statut' | 'date' | 'votes' | 'userId'>): Signalement {
  ensureSeed();
  const me = currentUser();
  const all = read<Signalement[]>(K.signalements, []);
  const sig: Signalement = { ...s, ref: 'SG-' + (4822 + all.length), statut: 'recu', date: nowIso(), votes: 1, userId: me?.id ?? null };
  all.push(sig);
  write(K.signalements, all);
  if (me) pushNotif(me.id, 'Signalement reçu', `${sig.type} (${sig.ref}) transmis aux services techniques.`, 'app');
  return sig;
}
export function voterSignalement(ref: string) {
  const all = read<Signalement[]>(K.signalements, []).map((s) => (s.ref === ref ? { ...s, votes: s.votes + 1 } : s));
  write(K.signalements, all);
}

/* ---------------- Rendez-vous ---------------- */
export function listRdv(userId: string) {
  ensureSeed();
  return read<RendezVous[]>(K.rdv, []).filter((r) => r.userId === userId && r.statut === 'confirme');
}
export function createRdv(r: Omit<RendezVous, 'ref' | 'statut' | 'userId'>): RendezVous | null {
  const me = currentUser();
  if (!me) return null;
  const all = read<RendezVous[]>(K.rdv, []);
  const rv: RendezVous = { ...r, ref: 'RV-' + (3392 + all.length), statut: 'confirme', userId: me.id };
  all.push(rv);
  write(K.rdv, all);
  pushNotif(me.id, 'Rendez-vous confirmé', `${rv.motif}, ${new Date(rv.date).toLocaleDateString('fr-FR')} à ${rv.creneau}, ${rv.lieu}.`, 'sms');
  return rv;
}
export function annulerRdv(ref: string) {
  write(
    K.rdv,
    read<RendezVous[]>(K.rdv, []).map((r) => (r.ref === ref ? { ...r, statut: 'annule' as const } : r)),
  );
}

/* ---------------- Utilitaires d'affichage ---------------- */
export const fcfa = (n: number) => (n ? new Intl.NumberFormat('fr-FR').format(n) + ' FCFA' : 'Gratuit');
export const dateFr = (iso: string, withTime = false) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}) });
export const relatif = (iso: string) => {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'à l’instant';
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 86400 * 7) return `il y a ${Math.floor(diff / 86400)} j`;
  return dateFr(iso);
};

export function toast(message: string, tone: 'success' | 'info' | 'warning' | 'danger' = 'info') {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent('mb:toast', { detail: { message, tone } }));
}
