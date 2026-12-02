<script lang="ts">
  import { onMount } from 'svelte';
  import 'leaflet/dist/leaflet.css';
  import Icon from './Icon.svelte';
  import { createSignalement, listSignalements, voterSignalement, getCommune, relatif, toast, type Signalement } from '../lib/store';
  import { COMMUNES } from '../lib/site';

  const TYPES = [
    { k: 'Dépôt d’ordures sauvage', i: 'trash' },
    { k: 'Nid-de-poule / voirie', i: 'road' },
    { k: 'Éclairage public en panne', i: 'bulb' },
    { k: 'Caniveau bouché / inondation', i: 'drop' },
    { k: 'Fuite d’eau / borne-fontaine', i: 'drop' },
    { k: 'Arbre ou poteau dangereux', i: 'tree' },
    { k: 'Occupation illégale de la voie', i: 'store' },
    { k: 'Autre problème', i: 'alert' },
  ];

  let type = $state('');
  let description = $state('');
  let quartier = $state('');
  let photo = $state('');
  let pos: [number, number] | null = $state(null);
  let done: Signalement | null = $state(null);
  let items: Signalement[] = $state([]);
  let voted: string[] = $state([]);
  let mapEl: HTMLDivElement;
  let L: any;
  let map: any;
  let marker: any;

  onMount(() => {
    items = listSignalements();
    const c = COMMUNES[getCommune()];
    import('leaflet').then((mod) => {
      L = mod.default ?? mod;
      map = L.map(mapEl, { zoomControl: true, attributionControl: true }).setView(c.centre, 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
      map.on('click', (e: any) => place([e.latlng.lat, e.latlng.lng]));
      for (const s of items) {
        if (s.lat && s.lon)
          L.circleMarker([s.lat, s.lon], { radius: 7, color: '#fff', weight: 2, fillColor: s.statut === 'resolu' ? '#0e8a5f' : '#ea2261', fillOpacity: 0.9 })
            .addTo(map)
            .bindPopup(`<b>${s.type}</b><br>${s.quartier ?? ''}`);
      }
    });
  });

  function place(p: [number, number]) {
    pos = p;
    if (!L) return;
    const icon = L.divIcon({ className: 'pin-me', html: '<span></span>', iconSize: [26, 26], iconAnchor: [13, 26] });
    if (marker) marker.setLatLng(p);
    else marker = L.marker(p, { icon, draggable: true }).addTo(map).on('dragend', (e: any) => (pos = [e.target.getLatLng().lat, e.target.getLatLng().lng]));
    map.setView(p, Math.max(map.getZoom(), 15));
  }

  function locate() {
    if (!navigator.geolocation) return toast('Géolocalisation indisponible', 'warning');
    navigator.geolocation.getCurrentPosition(
      (p) => place([p.coords.latitude, p.coords.longitude]),
      () => {
        toast('Position non autorisée : touchez la carte pour placer le point.', 'info');
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  function submit(e: Event) {
    e.preventDefault();
    if (!type) return toast('Choisissez le type de problème', 'warning');
    if (!pos && !quartier.trim()) return toast('Indiquez le quartier ou placez le point sur la carte', 'warning');
    done = createSignalement({ type, description, commune: getCommune(), quartier: quartier || undefined, lat: pos?.[0], lon: pos?.[1] });
    items = listSignalements();
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  function vote(ref: string) {
    if (voted.includes(ref)) return;
    voterSignalement(ref);
    voted = [...voted, ref];
    items = listSignalements();
  }
  const statut = (s: Signalement) => (s.statut === 'resolu' ? ['Résolu', 'pill-success'] : s.statut === 'pris_en_charge' ? ['Pris en charge', 'pill-info'] : ['Reçu', 'pill-neutral']);
</script>

{#if done}
  <div class="ok card card-float fade-up">
    <span class="ok-ico"><Icon name="checkCircle" size={34} /></span>
    <h2 class="display-md">Merci, signalement envoyé&nbsp;!</h2>
    <p class="mute">Référence <b class="tnum">{done.ref}</b>. Les services techniques ont été prévenus. Vous serez informé de la résolution.</p>
    <button class="btn btn-secondary" onclick={() => { done = null; type = ''; description = ''; photo = ''; }}>Faire un autre signalement</button>
  </div>
{:else}
  <form class="sf card" onsubmit={submit}>
    <p class="label">1. Quel est le problème ?</p>
    <div class="types">
      {#each TYPES as t}
        <button type="button" class="ty" aria-pressed={type === t.k} onclick={() => (type = t.k)}>
          <Icon name={t.i} size={20} />
          <span>{t.k}</span>
        </button>
      {/each}
    </div>

    <p class="label">2. Où ?</p>
    <div class="map" bind:this={mapEl}></div>
    <div class="loc">
      <button type="button" class="btn btn-ghost btn-sm" onclick={locate}><Icon name="locate" size={16} /> Ma position</button>
      <span class="caption">{pos ? `Point placé · ${pos[0].toFixed(4)}, ${pos[1].toFixed(4)}` : 'ou touchez la carte'}</span>
    </div>
    <div class="field">
      <label for="sq">Quartier / repère</label>
      <input id="sq" class="input" bind:value={quartier} placeholder="Ex. Boy-Rabé, près de l’église…" />
    </div>

    <p class="label">3. Détails (facultatif)</p>
    <textarea class="textarea" bind:value={description} placeholder="Décrivez brièvement…"></textarea>
    <div class="ph">
      {#if photo}
        <span class="pill pill-success"><Icon name="camera" size={14} /> {photo}</span>
      {:else}
        <label class="btn btn-ghost btn-sm">
          <Icon name="camera" size={16} /> Ajouter une photo
          <input type="file" accept="image/*" capture="environment" class="sr-only" onchange={(e) => (photo = (e.target as HTMLInputElement).files?.[0]?.name ?? '')} />
        </label>
      {/if}
    </div>
    <button class="btn btn-primary btn-block" type="submit">Envoyer le signalement</button>
    <p class="caption center">Signalement possible sans compte. Anonyme si vous n’êtes pas connecté.</p>
  </form>
{/if}

<section class="recent">
  <h2 class="heading-lg">Signalements récents</h2>
  <p class="caption">Soutenez un signalement existant plutôt que d’en créer un nouveau : la mairie traite en priorité les plus soutenus.</p>
  <div class="rl">
    {#each items.slice(0, 8) as s (s.ref)}
      <div class="ri">
        <div class="ri-main">
          <span class="t">{s.type}</span>
          <span class="caption">{s.quartier ?? 'Quartier non précisé'} · {s.commune === 'bimbo' ? 'Bimbo' : 'Bangui'} · {relatif(s.date)}</span>
          {#if s.description}<span class="d">{s.description}</span>{/if}
        </div>
        <div class="ri-side">
          <span class="pill pill-dot {statut(s)[1]}">{statut(s)[0]}</span>
          <button class="vote" class:on={voted.includes(s.ref)} onclick={() => vote(s.ref)} disabled={s.statut === 'resolu'}>
            <Icon name="hand" size={16} /> <span class="tnum">{s.votes}</span>
          </button>
        </div>
      </div>
    {/each}
  </div>
</section>

<style>
  .sf {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .label {
    margin: 8px 0 0;
  }
  .types {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
  @media (min-width: 640px) {
    .types {
      grid-template-columns: repeat(4, 1fr);
    }
  }
  .ty {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 12px;
    border: 1px solid var(--hairline);
    border-radius: var(--r-md);
    background: #fff;
    font-size: 13.5px;
    line-height: 1.25;
    text-align: left;
    cursor: pointer;
    color: var(--ink-2);
  }
  .ty[aria-pressed='true'] {
    border-color: var(--primary);
    background: var(--primary-tint);
    color: var(--primary-deep);
  }
  .map {
    height: 240px;
    border-radius: var(--r-md);
    border: 1px solid var(--hairline);
    background: var(--canvas-soft);
    z-index: 0;
  }
  .loc {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .ph {
    display: flex;
  }
  .ph label {
    cursor: pointer;
  }
  .center {
    text-align: center;
    margin: 0;
  }
  .ok {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  .ok p {
    margin: 0;
  }
  .ok-ico {
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--success-bg);
    color: var(--success);
  }
  .recent {
    margin-top: 36px;
  }
  .recent > .caption {
    margin: 6px 0 14px;
  }
  .rl {
    display: grid;
    gap: 8px;
  }
  .ri {
    display: flex;
    gap: 12px;
    padding: 14px;
    border: 1px solid var(--hairline);
    border-radius: var(--r-lg);
  }
  .ri-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .t {
    font-weight: 450;
  }
  .d {
    font-size: 13.5px;
    color: var(--ink-2);
  }
  .ri-side {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
  }
  .vote {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    padding: 6px 10px;
    border-radius: var(--r-pill);
    border: 1px solid var(--hairline);
    background: #fff;
    cursor: pointer;
    font-size: 13px;
  }
  .vote.on {
    background: var(--primary);
    border-color: var(--primary);
    color: #fff;
  }
  :global(.pin-me span) {
    display: block;
    width: 26px;
    height: 26px;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    background: var(--primary);
    border: 3px solid #fff;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
  }
</style>
