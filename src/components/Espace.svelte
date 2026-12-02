<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import StatusPill from './StatusPill.svelte';
  import {
    currentUser, listDemandes, listRdv, listSignalements, listNotifs, logout, updateUser, annulerRdv,
    STATUTS, relatif, dateFr, fcfa, toast, type User, type Demande, type RendezVous, type Signalement,
  } from '../lib/store';

  let user: User | null = $state(null);
  let ready = $state(false);
  let demandes: Demande[] = $state([]);
  let rdv: RendezVous[] = $state([]);
  let sigs: Signalement[] = $state([]);
  let unread = $state(0);
  let tab = $state<'demandes' | 'documents' | 'rdv' | 'signalements' | 'profil'>('demandes');
  let edit = $state<Partial<User>>({});

  function load() {
    user = currentUser();
    if (user) {
      demandes = listDemandes(user.id);
      rdv = listRdv(user.id);
      sigs = listSignalements().filter((s) => s.userId === user!.id);
      unread = listNotifs(user.id).filter((n) => !n.lu).length;
      edit = { ...user };
    }
    ready = true;
  }
  onMount(() => {
    load();
    const t = new URLSearchParams(location.search).get('tab');
    if (t) tab = t as typeof tab;
    addEventListener('mb:change', load);
    return () => removeEventListener('mb:change', load);
  });

  let enCours = $derived(demandes.filter((d) => ['soumise', 'paiement_attente', 'en_instruction', 'validee'].includes(d.statut)));
  let aCompleter = $derived(demandes.filter((d) => d.statut === 'a_completer'));
  let prets = $derived(demandes.filter((d) => d.statut === 'prete'));
  let docs = $derived(demandes.filter((d) => ['prete', 'delivree', 'validee'].includes(d.statut)));

  function saveProfil(e: Event) {
    e.preventDefault();
    updateUser({ prenom: edit.prenom, nom: edit.nom, email: edit.email, quartier: edit.quartier, arrondissement: edit.arrondissement, dateNaissance: edit.dateNaissance, lieuNaissance: edit.lieuNaissance });
    toast('Profil mis à jour', 'success');
  }
  function deco() {
    logout();
    toast('Vous êtes déconnecté', 'info');
    setTimeout(() => (location.href = '/'), 400);
  }
  const heure = new Date().getHours();
  const salut = heure < 12 ? 'Bonjour' : heure < 18 ? 'Bon après-midi' : 'Bonsoir';
</script>

{#if !ready}
  <div class="skeleton" style="height:120px"></div>
  <div class="skeleton" style="height:260px;margin-top:16px"></div>
{:else if !user}
  <div class="guest card card-float">
    <span class="icon-box"><Icon name="user" /></span>
    <h2 class="display-md">Votre espace citoyen</h2>
    <p class="mute">Retrouvez toutes vos demandes, vos documents officiels, vos rendez-vous et vos notifications en un seul endroit.</p>
    <ul>
      <li><Icon name="check" size={16} /> Formulaires pré-remplis automatiquement</li>
      <li><Icon name="check" size={16} /> Alertes SMS à chaque étape</li>
      <li><Icon name="check" size={16} /> Portefeuille de documents avec QR code</li>
    </ul>
    <a href="/connexion" class="btn btn-primary btn-block">Se connecter</a>
    <a href="/inscription" class="btn btn-secondary btn-block">Créer un compte gratuit</a>
  </div>
{:else}
  <section class="hello">
    <div>
      <p class="caption">{salut},</p>
      <h1 class="display-lg">{user.prenom} {user.nom}</h1>
      <p class="caption"><Icon name="pin" size={14} /> {user.quartier ?? ''}{user.arrondissement ? ' · ' + user.arrondissement : ''} · {user.commune === 'bimbo' ? 'Bimbo' : 'Bangui'}</p>
    </div>
    <a class="bell" href="/mon-espace/notifications" aria-label="Notifications">
      <Icon name="bell" />
      {#if unread}<span class="tnum">{unread}</span>{/if}
    </a>
  </section>

  {#if aCompleter.length}
    <a class="alert" href={`/mon-espace/demande?ref=${aCompleter[0].ref}`}>
      <Icon name="alert" size={20} />
      <span><b>Action requise :</b> {aCompleter[0].serviceTitre} — une pièce est à compléter.</span>
      <Icon name="chevronRight" size={18} />
    </a>
  {/if}
  {#if prets.length}
    <a class="alert ok" href={`/mon-espace/demande?ref=${prets[0].ref}`}>
      <Icon name="checkCircle" size={20} />
      <span><b>Prêt à retirer :</b> {prets[0].serviceTitre} — {prets[0].retrait.lieu}.</span>
      <Icon name="chevronRight" size={18} />
    </a>
  {/if}

  <div class="stats">
    <div><b class="tnum">{enCours.length}</b><span>En cours</span></div>
    <div><b class="tnum">{aCompleter.length}</b><span>À compléter</span></div>
    <div><b class="tnum">{prets.length}</b><span>Prêts</span></div>
    <div><b class="tnum">{demandes.length}</b><span>Au total</span></div>
  </div>

  <div class="quick">
    <a href="/services" class="btn btn-primary"><Icon name="plus" size={18} /> Nouvelle démarche</a>
    <a href="/rendez-vous" class="btn btn-ghost"><Icon name="calendar" size={18} /> Rendez-vous</a>
    <a href="/signaler" class="btn btn-ghost"><Icon name="megaphone" size={18} /> Signaler</a>
  </div>

  <div class="tabs chips" role="tablist">
    {#each [['demandes', 'Mes demandes'], ['documents', 'Mes documents'], ['rdv', 'Rendez-vous'], ['signalements', 'Signalements'], ['profil', 'Profil']] as [k, l]}
      <button class="chip" role="tab" aria-selected={tab === k} aria-pressed={tab === k} onclick={() => (tab = k as typeof tab)}>{l}</button>
    {/each}
  </div>

  {#if tab === 'demandes'}
    {#if demandes.length === 0}
      <div class="empty card"><p>Aucune demande pour l’instant.</p><a class="btn btn-primary btn-sm" href="/services">Faire ma première démarche</a></div>
    {:else}
      <div class="list">
        {#each demandes as d (d.ref)}
          <a class="item" href={`/mon-espace/demande?ref=${d.ref}`}>
            <div class="it-main">
              <span class="t">{d.serviceTitre}</span>
              <span class="caption tnum">{d.ref} · {relatif(d.updatedAt)}</span>
            </div>
            <StatusPill statut={d.statut} />
          </a>
        {/each}
      </div>
    {/if}
  {:else if tab === 'documents'}
    <p class="caption" style="margin:0 0 12px">Vos documents officiels délivrés, vérifiables par QR code par toute administration.</p>
    <div class="docs">
      {#each docs as d (d.ref)}
        <a class="doc" href={`/mon-espace/demande?ref=${d.ref}`}>
          <div class="doc-top">
            <img src="/images/logo-bangui.png" width="28" height="28" alt="" />
            <span class="pill pill-success">Authentique</span>
          </div>
          <b>{d.serviceTitre}</b>
          <span class="caption tnum">{d.ref} · {dateFr(d.updatedAt)}</span>
          <span class="code tnum"><Icon name="qr" size={16} /> {d.codeVerification}</span>
        </a>
      {:else}
        <p class="mute">Aucun document délivré pour le moment.</p>
      {/each}
    </div>
  {:else if tab === 'rdv'}
    <div class="list">
      {#each rdv as r (r.ref)}
        <div class="item">
          <div class="date"><b class="tnum">{new Date(r.date).getDate()}</b><span>{new Date(r.date).toLocaleDateString('fr-FR', { month: 'short' })}</span></div>
          <div class="it-main">
            <span class="t">{r.motif}</span>
            <span class="caption">{r.lieu} · <span class="tnum">{r.creneau}</span></span>
          </div>
          <button class="btn btn-ghost btn-sm" onclick={() => { annulerRdv(r.ref); toast('Rendez-vous annulé', 'info'); }}>Annuler</button>
        </div>
      {:else}
        <div class="empty card"><p>Aucun rendez-vous à venir.</p><a class="btn btn-primary btn-sm" href="/rendez-vous">Prendre rendez-vous</a></div>
      {/each}
    </div>
  {:else if tab === 'signalements'}
    <div class="list">
      {#each sigs as s (s.ref)}
        <div class="item">
          <div class="it-main">
            <span class="t">{s.type}</span>
            <span class="caption">{s.quartier ?? ''} · {relatif(s.date)} · <span class="tnum">{s.votes}</span> soutien(s)</span>
          </div>
          <span class="pill {s.statut === 'resolu' ? 'pill-success' : s.statut === 'pris_en_charge' ? 'pill-info' : 'pill-neutral'} pill-dot">{s.statut === 'resolu' ? 'Résolu' : s.statut === 'pris_en_charge' ? 'Pris en charge' : 'Reçu'}</span>
        </div>
      {:else}
        <div class="empty card"><p>Aucun signalement.</p><a class="btn btn-primary btn-sm" href="/signaler">Signaler un problème</a></div>
      {/each}
    </div>
  {:else}
    <form class="profil card" onsubmit={saveProfil}>
      <div class="g2">
        <div class="field"><label for="p1">Prénom(s)</label><input id="p1" class="input" bind:value={edit.prenom} /></div>
        <div class="field"><label for="p2">Nom</label><input id="p2" class="input" bind:value={edit.nom} /></div>
        <div class="field"><label for="p3">Date de naissance</label><input id="p3" type="date" class="input" bind:value={edit.dateNaissance} /></div>
        <div class="field"><label for="p4">Lieu de naissance</label><input id="p4" class="input" bind:value={edit.lieuNaissance} /></div>
        <div class="field"><label for="p5">Quartier</label><input id="p5" class="input" bind:value={edit.quartier} /></div>
        <div class="field"><label for="p6">E-mail</label><input id="p6" type="email" class="input" bind:value={edit.email} /></div>
      </div>
      <div class="ro">
        <span><Icon name="phoneMobile" size={16} /> <span class="tnum">+236 {user.telephone}</span></span>
        {#if user.nin}<span><Icon name="card" size={16} /> NIN <span class="tnum">{user.nin}</span></span>{/if}
        <span><Icon name="calendar" size={16} /> Inscrit le {dateFr(user.createdAt)}</span>
      </div>
      <div class="pf-actions">
        <button class="btn btn-primary" type="submit">Enregistrer</button>
        <button class="btn btn-ghost" type="button" onclick={deco}><Icon name="logout" size={18} /> Se déconnecter</button>
      </div>
    </form>
  {/if}
{/if}

<style>
  .guest {
    max-width: 480px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 28px;
  }
  .guest p {
    margin: 0;
  }
  .guest ul {
    list-style: none;
    padding: 0;
    margin: 4px 0 8px;
    display: grid;
    gap: 8px;
    font-size: 14.5px;
  }
  .guest li {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .guest li :global(.ico) {
    color: var(--success);
  }
  .hello {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 18px;
  }
  .hello p {
    margin: 0;
    display: flex;
    gap: 4px;
    align-items: center;
  }
  .hello h1 {
    margin: 2px 0 6px;
  }
  .bell {
    position: relative;
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: 1px solid var(--hairline);
    background: #fff;
    color: var(--ink);
    flex-shrink: 0;
  }
  .bell span {
    position: absolute;
    top: -2px;
    right: -2px;
    min-width: 20px;
    height: 20px;
    border-radius: 10px;
    background: var(--ruby);
    color: #fff;
    font-size: 11px;
    display: grid;
    place-items: center;
    border: 2px solid #fff;
  }
  .alert {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 12px 14px;
    border-radius: var(--r-md);
    background: var(--warning-bg);
    color: var(--warning);
    margin-bottom: 10px;
    font-size: 14px;
  }
  .alert span {
    flex: 1;
    color: var(--ink);
  }
  .alert b {
    font-weight: 500;
  }
  .alert.ok {
    background: var(--success-bg);
    color: var(--success);
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1px;
    background: var(--hairline);
    border: 1px solid var(--hairline);
    border-radius: var(--r-lg);
    overflow: hidden;
    margin: 16px 0;
  }
  .stats div {
    background: #fff;
    padding: 14px 10px;
    text-align: center;
  }
  .stats b {
    display: block;
    font-size: 26px;
    font-weight: 300;
    color: var(--primary);
  }
  .stats span {
    font-size: 12px;
    color: var(--ink-mute);
  }
  .quick {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    scrollbar-width: none;
    margin-bottom: 20px;
  }
  .quick .btn {
    flex-shrink: 0;
  }
  .tabs {
    margin-bottom: 14px;
  }
  .list {
    display: grid;
    gap: 8px;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px;
    border: 1px solid var(--hairline);
    border-radius: var(--r-lg);
    background: #fff;
    color: var(--ink);
  }
  a.item:hover {
    border-color: var(--primary-subdued);
    color: var(--ink);
  }
  .it-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .t {
    font-weight: 450;
    font-size: 15px;
  }
  .date {
    flex-shrink: 0;
    width: 48px;
    text-align: center;
    padding: 6px 0;
    border-radius: var(--r-md);
    background: var(--primary-tint);
    color: var(--primary);
  }
  .date b {
    display: block;
    font-size: 20px;
    font-weight: 400;
    line-height: 1;
  }
  .date span {
    font-size: 11px;
  }
  .docs {
    display: grid;
    gap: 12px;
    grid-template-columns: 1fr;
  }
  @media (min-width: 560px) {
    .docs {
      grid-template-columns: 1fr 1fr;
    }
  }
  .doc {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px;
    border-radius: var(--r-lg);
    background: linear-gradient(135deg, #1c1e54 0%, #2e2b8c 60%, #533afd 100%);
    color: #fff;
    box-shadow: var(--shadow-2);
  }
  .doc:hover {
    color: #fff;
    transform: translateY(-1px);
  }
  .doc-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  .doc-top img {
    border-radius: 6px;
    background: #fff;
  }
  .doc b {
    font-weight: 450;
  }
  .doc .caption {
    color: rgba(255, 255, 255, 0.7);
  }
  .doc .code {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    margin-top: 6px;
    font-size: 13px;
    letter-spacing: 1px;
  }
  .empty {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    color: var(--ink-mute);
  }
  .empty p {
    margin: 0;
  }
  .profil .g2 {
    display: grid;
    gap: 14px;
    grid-template-columns: 1fr;
  }
  @media (min-width: 560px) {
    .profil .g2 {
      grid-template-columns: 1fr 1fr;
    }
  }
  .ro {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 18px;
    margin: 18px 0;
    font-size: 13.5px;
    color: var(--ink-mute);
  }
  .ro > span {
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }
  .pf-actions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
</style>
