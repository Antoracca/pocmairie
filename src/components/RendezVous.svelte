<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import { currentUser, createRdv, getCommune, toast, type RendezVous } from '../lib/store';

  const MOTIFS = ['Dépôt de dossier d’état civil', 'Retrait de document', 'Mariage (publication des bans)', 'Urbanisme / permis', 'Taxes et recettes', 'Rencontre avec un élu (audience)', 'Autre'];
  const CRENEAUX = ['07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00'];

  let logged = $state(false);
  let motif = $state(MOTIFS[0]);
  let lieu = $state('');
  let jour = $state(0);
  let creneau = $state('');
  let done: RendezVous | null = $state(null);
  let lieux: string[] = $state([]);

  const jours = Array.from({ length: 14 }, (_, i) => new Date(Date.now() + (i + 1) * 864e5)).filter((d) => d.getDay() !== 0 && d.getDay() !== 6).slice(0, 8);
  // créneaux « complets » déterministes pour le réalisme
  const plein = (j: number, c: string) => (j * 7 + CRENEAUX.indexOf(c) * 3) % 5 === 0;

  onMount(() => {
    logged = !!currentUser();
    lieux = getCommune() === 'bimbo' ? ['Mairie de Bimbo'] : ['Hôtel de ville', ...['1er', '2e', '3e', '4e', '5e', '6e', '7e', '8e', '9e'].map((n) => `Mairie du ${n} arrondissement`)];
    const u = currentUser();
    lieu = u?.arrondissement && getCommune() === 'bangui' ? `Mairie du ${u.arrondissement}` : lieux[0];
  });

  function reserver() {
    if (!creneau) return toast('Choisissez un créneau', 'warning');
    const r = createRdv({ motif, lieu, date: jours[jour].toISOString(), creneau });
    if (r) done = r;
  }
  const fmtJ = (d: Date) => ({ j: d.toLocaleDateString('fr-FR', { weekday: 'short' }), n: d.getDate(), m: d.toLocaleDateString('fr-FR', { month: 'short' }) });
</script>

{#if !logged}
  <div class="card card-float gate">
    <Icon name="lock" size={24} />
    <p>Connectez-vous pour réserver un créneau et recevoir le rappel par SMS.</p>
    <a class="btn btn-primary" href="/connexion?next=/rendez-vous">Se connecter</a>
  </div>
{:else if done}
  <div class="card card-float ok fade-up">
    <span class="ok-ico"><Icon name="calendar" size={30} /></span>
    <h2 class="display-md">Rendez-vous confirmé</h2>
    <p class="big tnum">{new Date(done.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} · {done.creneau}</p>
    <p class="mute">{done.lieu} — {done.motif}<br />Référence <b class="tnum">{done.ref}</b>. Un rappel SMS vous sera envoyé la veille.</p>
    <a class="btn btn-secondary" href="/mon-espace?tab=rdv">Voir mes rendez-vous</a>
  </div>
{:else}
  <div class="card rv">
    <div class="field">
      <label for="m">Motif</label>
      <select id="m" class="select" bind:value={motif}>{#each MOTIFS as x}<option>{x}</option>{/each}</select>
    </div>
    <div class="field">
      <label for="l">Lieu</label>
      <select id="l" class="select" bind:value={lieu}>{#each lieux as x}<option>{x}</option>{/each}</select>
    </div>
    <p class="label">Jour</p>
    <div class="days chips">
      {#each jours as d, i}
        {@const f = fmtJ(d)}
        <button class="day" aria-pressed={jour === i} onclick={() => { jour = i; creneau = ''; }}>
          <span>{f.j}</span><b class="tnum">{f.n}</b><span>{f.m}</span>
        </button>
      {/each}
    </div>
    <p class="label">Créneau</p>
    <div class="slots">
      {#each CRENEAUX as c}
        <button class="slot tnum" aria-pressed={creneau === c} disabled={plein(jour, c)} onclick={() => (creneau = c)}>{plein(jour, c) ? 'Complet' : c}</button>
      {/each}
    </div>
    <button class="btn btn-primary btn-block" onclick={reserver}>Confirmer le rendez-vous</button>
  </div>
{/if}

<style>
  .rv {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 20px;
  }
  .label {
    margin: 4px 0 -6px;
  }
  .day {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 64px;
    padding: 8px 0;
    border-radius: var(--r-md);
    border: 1px solid var(--hairline);
    background: #fff;
    cursor: pointer;
    font-size: 12px;
    color: var(--ink-mute);
  }
  .day b {
    font-size: 20px;
    font-weight: 400;
    color: var(--ink);
  }
  .day[aria-pressed='true'] {
    background: var(--ink);
    border-color: var(--ink);
    color: rgba(255, 255, 255, 0.75);
  }
  .day[aria-pressed='true'] b {
    color: #fff;
  }
  .slots {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  @media (min-width: 560px) {
    .slots {
      grid-template-columns: repeat(7, 1fr);
    }
  }
  .slot {
    min-height: 42px;
    border-radius: var(--r-md);
    border: 1px solid var(--hairline);
    background: #fff;
    cursor: pointer;
    font-size: 14px;
  }
  .slot[aria-pressed='true'] {
    background: var(--primary);
    border-color: var(--primary);
    color: #fff;
  }
  .slot:disabled {
    background: var(--canvas-soft);
    color: var(--ink-mute);
    font-size: 11.5px;
    cursor: not-allowed;
    text-decoration: line-through;
  }
  .gate,
  .ok {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .gate p,
  .ok p {
    margin: 0;
  }
  .ok-ico {
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--primary-tint);
    color: var(--primary);
  }
  .big {
    font-size: 20px;
    text-transform: capitalize;
  }
</style>
