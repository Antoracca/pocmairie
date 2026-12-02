<script lang="ts">
  import { onMount } from 'svelte';
  import 'leaflet/dist/leaflet.css';
  import Icon from './Icon.svelte';
  import { getCommune, listSignalements } from '../lib/store';

  type Arr = { numero: number; centre: [number, number]; population: number | null; superficie: number | null; quartiers: [string, number, number][]; sansCoord: string[] };
  type Poi = { n: string; t: string; c: string; a: number | null; lat: number; lon: number };
  type Data = { bangui: { centre: [number, number]; arrondissements: Arr[] }; bimbo: { centre: [number, number]; population: number; quartiers: [string, number, number][] }; poi: Poi[]; geo: any; sources: string };

  let { maires }: { maires: { numero: number; maire: string | null; note?: string }[] } = $props();

  const COLORS = ['#533afd', '#ea2261', '#0b62c4', '#289728', '#9b6829', '#f96bee', '#0e8a5f', '#2e2b8c', '#d21034'];
  const POI_META: Record<string, { label: string; color: string; icon: string }> = {
    mairie: { label: 'Mairies', color: '#1c1e54', icon: 'building' },
    'etat-civil': { label: 'État civil', color: '#533afd', icon: 'baby' },
    marche: { label: 'Marchés', color: '#9b6829', icon: 'store' },
    sante: { label: 'Santé', color: '#ea2261', icon: 'heart' },
    stade: { label: 'Stades', color: '#0e8a5f', icon: 'star' },
    cimetiere: { label: 'Cimetières', color: '#64748d', icon: 'cross' },
    autre: { label: 'Autres lieux', color: '#0b62c4', icon: 'pin' },
  };

  let data: Data | null = $state(null);
  let loadErr = $state(false);
  let mapEl: HTMLDivElement;
  let L: any, map: any;
  let layers: Record<string, any> = {};
  let show = $state<Record<string, boolean>>({ arr: true, quartiers: true, mairie: true, 'etat-civil': true, marche: true, sante: true, stade: false, cimetiere: false, autre: false, signalements: false });
  let selected: number | 'bimbo' | null = $state(null);
  let q = $state('');
  let here: string | null = $state(null);
  let sheetOpen = $state(false);

  const ord = (n: number) => (n === 1 ? '1er' : `${n}e`);
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const fmt = (n: number | null) => (n ? new Intl.NumberFormat('fr-FR').format(n) : 'n.c.');

  let allQ = $derived(
    data
      ? [
          ...data.bangui.arrondissements.flatMap((a) => a.quartiers.map((x) => ({ n: x[0], lat: x[1], lon: x[2], arr: a.numero as number | 'bimbo' }))),
          ...data.bimbo.quartiers.map((x) => ({ n: x[0], lat: x[1], lon: x[2], arr: 'bimbo' as const })),
        ]
      : [],
  );
  let results = $derived(q.trim().length < 2 ? [] : allQ.filter((x) => norm(x.n).includes(norm(q.trim()))).slice(0, 8));
  let selArr = $derived(data && typeof selected === 'number' ? data.bangui.arrondissements.find((a) => a.numero === selected) ?? null : null);
  let selMaire = $derived(typeof selected === 'number' ? maires.find((m) => m.numero === selected) : null);

  onMount(async () => {
    try {
      const [res, mod] = await Promise.all([fetch('/data/carte.json'), import('leaflet')]);
      data = await res.json();
      L = mod.default ?? mod;
    } catch {
      loadErr = true;
      return;
    }
    const commune = getCommune();
    map = L.map(mapEl, { zoomControl: false, preferCanvas: true }).setView(commune === 'bimbo' ? [4.33, 18.5] : [4.385, 18.565], commune === 'bimbo' ? 12 : 13);
    L.control.zoom({ position: 'topright' }).addTo(map);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap · limites OCHA/ACTED 2018' }).addTo(map);
    build();
    const p = new URLSearchParams(location.search).get('arr');
    if (p) select(p === 'bimbo' ? 'bimbo' : Number(p));
    else if (commune === 'bimbo') select('bimbo', false);
  });

  function build() {
    if (!data) return;
    layers.arr = L.geoJSON(data.geo, {
      style: (f: any) => {
        const n = f.properties.numero;
        const c = n ? COLORS[(n - 1) % COLORS.length] : '#289728';
        return { color: c, weight: 2, fillColor: c, fillOpacity: n ? 0.12 : 0.05, dashArray: n ? undefined : '6 6' };
      },
      onEachFeature: (f: any, layer: any) => {
        const n = f.properties.numero;
        layer.on('click', () => select(n ?? 'bimbo', false));
        if (n) layer.bindTooltip(ord(n), { permanent: true, direction: 'center', className: 'arr-label' });
      },
    }).addTo(map);

    const qGroup = L.layerGroup();
    data.bangui.arrondissements.forEach((a) =>
      a.quartiers.forEach(([n, lat, lon]) =>
        L.circleMarker([lat, lon], { radius: 3.5, color: '#fff', weight: 1, fillColor: COLORS[(a.numero - 1) % COLORS.length], fillOpacity: 0.95 })
          .bindTooltip(`${n} · ${ord(a.numero)} arr.`)
          .addTo(qGroup),
      ),
    );
    data.bimbo.quartiers.forEach(([n, lat, lon]) =>
      L.circleMarker([lat, lon], { radius: 3.5, color: '#fff', weight: 1, fillColor: '#289728', fillOpacity: 0.95 }).bindTooltip(`${n} · Bimbo`).addTo(qGroup),
    );
    layers.quartiers = qGroup.addTo(map);

    for (const t of Object.keys(POI_META)) {
      const g = L.layerGroup();
      data.poi
        .filter((p) => p.t === t)
        .forEach((p) => {
          const icon = L.divIcon({ className: 'poi-pin', html: `<span style="background:${POI_META[t].color}"></span>`, iconSize: [18, 18], iconAnchor: [9, 9] });
          L.marker([p.lat, p.lon], { icon }).bindPopup(`<b>${p.n}</b><br><small>${POI_META[t].label}${p.a ? ' · ' + ord(p.a) + ' arr.' : p.c === 'bimbo' ? ' · Bimbo' : ''}</small>`).addTo(g);
        });
      layers[t] = g;
      if (show[t]) g.addTo(map);
    }

    const sg = L.layerGroup();
    listSignalements().forEach((s) => {
      if (s.lat && s.lon)
        L.circleMarker([s.lat, s.lon], { radius: 8, color: '#fff', weight: 2, fillColor: s.statut === 'resolu' ? '#0e8a5f' : '#ea2261', fillOpacity: 0.9 })
          .bindPopup(`<b>${s.type}</b><br><small>${s.quartier ?? ''} · ${s.votes} soutiens</small>`)
          .addTo(sg);
    });
    layers.signalements = sg;
  }

  function toggle(k: string) {
    show[k] = !show[k];
    if (!map || !layers[k]) return;
    if (show[k]) layers[k].addTo(map);
    else map.removeLayer(layers[k]);
  }

  function select(n: number | 'bimbo', fly = true) {
    selected = n;
    sheetOpen = true;
    if (!map || !data) return;
    restyle();
    const f = data.geo.features.find((x: any) => (n === 'bimbo' ? x.properties.commune === 'bimbo' : x.properties.numero === n));
    if (f) {
      const b = L.geoJSON(f).getBounds();
      fly ? map.flyToBounds(b, { padding: [30, 30], duration: 0.6 }) : map.fitBounds(b, { padding: [30, 30] });
    } else if (typeof n === 'number') {
      map.flyTo(data.bangui.centre, 12);
    }
  }

  function restyle() {
    layers.arr?.setStyle((f: any) => {
      const num = f.properties.numero;
      const isSel = num ? num === selected : selected === 'bimbo';
      const c = num ? COLORS[(num - 1) % COLORS.length] : '#289728';
      return { color: c, weight: isSel ? 3.5 : 1.5, fillColor: c, fillOpacity: isSel ? 0.28 : num ? 0.08 : 0.04, dashArray: num ? undefined : '6 6' };
    });
  }

  function goQuartier(x: { n: string; lat: number; lon: number; arr: number | 'bimbo' }) {
    q = '';
    selected = x.arr;
    sheetOpen = true;
    map?.flyTo([x.lat, x.lon], 16, { duration: 0.7 });
    L?.popup().setLatLng([x.lat, x.lon]).setContent(`<b>${x.n}</b><br><small>${x.arr === 'bimbo' ? 'Commune de Bimbo' : ord(x.arr) + ' arrondissement'}</small>`).openOn(map);
  }

  function inside(pt: [number, number], ring: number[][]) {
    let c = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  function locate() {
    if (!navigator.geolocation) return;
    here = 'Localisation…';
    navigator.geolocation.getCurrentPosition(
      (p) => whereAmI(p.coords.latitude, p.coords.longitude),
      () => {
        // démo : position fictive à Boy-Rabé (4e)
        here = 'Position non disponible : démonstration avec un point à Boy-Rabé';
        whereAmI(4.3946, 18.5452, true);
      },
      { timeout: 7000 },
    );
  }
  function whereAmI(lat: number, lon: number, demo = false) {
    if (!data) return;
    const pt: [number, number] = [lon, lat];
    const f = data.geo.features.find((x: any) => {
      const rings = x.geometry.type === 'Polygon' ? [x.geometry.coordinates[0]] : x.geometry.coordinates.map((p: any) => p[0]);
      return rings.some((r: number[][]) => inside(pt, r));
    });
    let best = allQ[0];
    let d = Infinity;
    for (const x of allQ) {
      const dd = (x.lat - lat) ** 2 + (x.lon - lon) ** 2;
      if (dd < d) {
        d = dd;
        best = x;
      }
    }
    const zone = f ? (f.properties.numero ? `${ord(f.properties.numero)} arrondissement` : 'Commune de Bimbo') : 'hors des limites connues';
    here = `${demo ? '(démo) ' : ''}Vous êtes dans le ${zone}, près de ${best?.n ?? 'un quartier'}.`.replace('le Commune', 'la commune').replace('le hors', 'hors');
    L.circleMarker([lat, lon], { radius: 9, color: '#fff', weight: 3, fillColor: '#533afd', fillOpacity: 1 }).addTo(map);
    map.flyTo([lat, lon], 15);
    if (f) {
      selected = f.properties.numero ?? 'bimbo';
      sheetOpen = true;
    }
  }
</script>

<div class="wrap">
  <div class="mapbox">
    <div class="map" bind:this={mapEl}>
      {#if !data && !loadErr}<div class="loading"><span class="spin"></span> Chargement de la carte…</div>{/if}
      {#if loadErr}<div class="loading">Carte indisponible hors connexion. Réessayez avec du réseau.</div>{/if}
    </div>

    <div class="overlay-top">
      <label class="search">
        <Icon name="search" size={18} />
        <input type="search" bind:value={q} placeholder="Chercher un quartier…" aria-label="Chercher un quartier" />
      </label>
      {#if results.length}
        <ul class="results">
          {#each results as r}
            <li><button onclick={() => goQuartier(r)}><b>{r.n}</b><span>{r.arr === 'bimbo' ? 'Bimbo' : ord(r.arr) + ' arr.'}</span></button></li>
          {/each}
        </ul>
      {/if}
      <div class="chips layers">
        <button class="chip" aria-pressed={show.arr} onclick={() => toggle('arr')}>Arrondissements</button>
        <button class="chip" aria-pressed={show.quartiers} onclick={() => toggle('quartiers')}>Quartiers</button>
        {#each Object.entries(POI_META) as [k, m]}
          <button class="chip" aria-pressed={show[k]} onclick={() => toggle(k)}><span class="dot" style="background:{m.color}"></span>{m.label}</button>
        {/each}
        <button class="chip" aria-pressed={show.signalements} onclick={() => toggle('signalements')}><span class="dot" style="background:#ea2261"></span>Signalements</button>
      </div>
    </div>
    <button class="locate" onclick={locate} aria-label="Me localiser"><Icon name="locate" size={20} /></button>
    {#if here}<div class="here"><Icon name="pin" size={16} /> {here}</div>{/if}
  </div>

  <aside class="panel" class:open={sheetOpen}>
    <button class="grip" onclick={() => (sheetOpen = !sheetOpen)} aria-label="Afficher le panneau"><span></span></button>
    {#if selected === null}
      <p class="eyebrow">Bangui · 9 arrondissements</p>
      <h2 class="heading-lg">Choisissez un arrondissement</h2>
      <div class="arr-list">
        {#each maires as m}
          <button class="arr-b" onclick={() => select(m.numero)}>
            <span class="n tnum" style="background:{COLORS[(m.numero - 1) % COLORS.length]}">{ord(m.numero)}</span>
            <span class="t"><b>{ord(m.numero)} arrondissement</b><small>{m.maire ?? 'Maire à confirmer'}</small></span>
          </button>
        {/each}
        <button class="arr-b" onclick={() => select('bimbo')}>
          <span class="n" style="background:#289728">B</span>
          <span class="t"><b>Commune de Bimbo</b><small>Commune voisine</small></span>
        </button>
      </div>
    {:else if selected === 'bimbo'}
      <button class="back" onclick={() => { selected = null; restyle(); }}><Icon name="arrowLeft" size={16} /> Tous les arrondissements</button>
      <p class="eyebrow" style="color:#289728">Commune voisine</p>
      <h2 class="display-md">Commune de Bimbo</h2>
      <div class="facts">
        <div><small>Population (2021)</small><b class="tnum">{fmt(data?.bimbo.population ?? null)}</b></div>
        <div><small>Quartiers & secteurs</small><b class="tnum">{data?.bimbo.quartiers.length ?? 'n.c.'}</b></div>
      </div>
      <p class="label">Quartiers & localités</p>
      <div class="qchips">
        {#each data?.bimbo.quartiers ?? [] as [n, lat, lon]}
          <button class="qc" onclick={() => goQuartier({ n, lat, lon, arr: 'bimbo' })}>{n}</button>
        {/each}
      </div>
    {:else}
      <button class="back" onclick={() => { selected = null; restyle(); }}><Icon name="arrowLeft" size={16} /> Tous les arrondissements</button>
      <p class="eyebrow" style="color:{COLORS[(selected - 1) % COLORS.length]}">Ville de Bangui</p>
      <h2 class="display-md">{ord(selected)} arrondissement</h2>
      <p class="caption">Maire : <b>{selMaire?.maire ?? 'à confirmer'}</b>{selMaire?.note ? ` · ${selMaire.note}` : ''}</p>
      <div class="facts">
        <div><small>Population (estim.)</small><b class="tnum">{fmt(selArr?.population ?? null)}</b></div>
        <div><small>Superficie</small><b class="tnum">{selArr?.superficie ? selArr.superficie.toLocaleString('fr-FR') + ' km²'  : 'n.c.'}</b></div>
        <div><small>Quartiers</small><b class="tnum">{selArr ? selArr.quartiers.length + selArr.sansCoord.length  : 'n.c.'}</b></div>
      </div>
      {#if selected === 9}
        <p class="hint-9 caption"><Icon name="info" size={14} /> Le 9e arrondissement (Landja-Mboko) a été créé en 2021 : ses limites officielles ne sont pas encore publiées.</p>
      {/if}
      <div class="acts">
        <a class="btn btn-primary btn-sm" href="/rendez-vous">Rendez-vous à la mairie</a>
        <a class="btn btn-ghost btn-sm" href="/signaler">Signaler un problème</a>
      </div>
      {#if selArr}
        <p class="label">Quartiers</p>
        <div class="qchips">
          {#each selArr.quartiers as [n, lat, lon]}
            <button class="qc" onclick={() => goQuartier({ n, lat, lon, arr: selected as number })}>{n}</button>
          {/each}
          {#each selArr.sansCoord as n}<span class="qc off">{n}</span>{/each}
        </div>
      {/if}
    {/if}
    <p class="micro src">{data?.sources ?? ''}</p>
  </aside>
</div>

<style>
  .wrap {
    position: relative;
    display: grid;
    grid-template-columns: 1fr;
  }
  @media (min-width: 960px) {
    .wrap {
      grid-template-columns: 1fr 380px;
      height: calc(100vh - var(--header-h));
    }
  }
  .mapbox {
    position: relative;
    height: calc(100vh - var(--header-h) - var(--bottomnav-h) - var(--safe-bottom));
    min-height: 420px;
  }
  @media (min-width: 960px) {
    .mapbox {
      height: 100%;
    }
  }
  .map {
    position: absolute;
    inset: 0;
    background: #eef2f6;
    z-index: 0;
  }
  .loading {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    color: var(--ink-mute);
    font-size: 14px;
    gap: 8px;
  }
  .spin {
    display: inline-block;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    border: 2px solid var(--primary-tint);
    border-top-color: var(--primary);
    animation: spin 0.8s linear infinite;
    vertical-align: middle;
    margin-right: 6px;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  .overlay-top {
    position: absolute;
    top: 12px;
    left: 12px;
    right: 60px;
    z-index: 500;
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 520px;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 14px;
    min-height: 46px;
    border-radius: var(--r-pill);
    background: #fff;
    box-shadow: var(--shadow-2);
    color: var(--ink-mute);
  }
  .search input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    font-size: 16px;
    color: var(--ink);
    background: none;
  }
  .results {
    list-style: none;
    margin: 0;
    padding: 6px;
    background: #fff;
    border-radius: var(--r-lg);
    box-shadow: var(--shadow-3);
  }
  .results button {
    width: 100%;
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding: 10px;
    border: 0;
    background: none;
    border-radius: var(--r-md);
    cursor: pointer;
    font-size: 14.5px;
    text-align: left;
  }
  .results button:hover {
    background: var(--canvas-soft);
  }
  .results b {
    font-weight: 450;
  }
  .results span {
    color: var(--ink-mute);
    font-size: 13px;
  }
  .layers .chip {
    background: rgba(255, 255, 255, 0.95);
    box-shadow: var(--shadow-1);
    font-size: 13px;
    min-height: 34px;
    padding: 6px 12px;
  }
  .layers .chip[aria-pressed='true'] {
    background: var(--ink);
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .locate {
    position: absolute;
    right: 12px;
    bottom: 24px;
    z-index: 500;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: 0;
    background: #fff;
    box-shadow: var(--shadow-2);
    display: grid;
    place-items: center;
    color: var(--primary);
    cursor: pointer;
  }
  @media (max-width: 959px) {
    .locate {
      bottom: 110px;
    }
  }
  .here {
    position: absolute;
    left: 12px;
    right: 72px;
    bottom: 24px;
    z-index: 500;
    display: flex;
    gap: 6px;
    align-items: center;
    padding: 10px 14px;
    border-radius: var(--r-md);
    background: var(--ink);
    color: #fff;
    font-size: 13.5px;
  }
  @media (max-width: 959px) {
    .here {
      bottom: 110px;
    }
  }
  .panel {
    background: #fff;
    padding: 16px 18px 24px;
    overflow-y: auto;
    border-left: 1px solid var(--hairline);
  }
  @media (max-width: 959px) {
    .panel {
      position: fixed;
      left: 0;
      right: 0;
      bottom: calc(var(--bottomnav-h) + var(--safe-bottom));
      z-index: 600;
      max-height: 62vh;
      border-radius: 18px 18px 0 0;
      border: 0;
      box-shadow: 0 -10px 30px rgba(13, 37, 61, 0.15);
      transform: translateY(calc(100% - 96px));
      transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .panel.open {
      transform: none;
    }
  }
  .grip {
    display: none;
    width: 100%;
    border: 0;
    background: none;
    padding: 0 0 10px;
    cursor: pointer;
  }
  .grip span {
    display: block;
    width: 40px;
    height: 4px;
    margin: 0 auto;
    border-radius: 2px;
    background: var(--hairline-input);
  }
  @media (max-width: 959px) {
    .grip {
      display: block;
    }
  }
  .panel h2 {
    margin: 4px 0 6px;
  }
  .arr-list {
    display: grid;
    gap: 6px;
    margin-top: 14px;
  }
  .arr-b {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px;
    border: 1px solid var(--hairline);
    border-radius: var(--r-md);
    background: #fff;
    cursor: pointer;
    text-align: left;
  }
  .arr-b:hover {
    border-color: var(--primary-subdued);
  }
  .arr-b .n {
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: grid;
    place-items: center;
    color: #fff;
    font-size: 13px;
  }
  .arr-b .t {
    display: flex;
    flex-direction: column;
  }
  .arr-b b {
    font-weight: 450;
    font-size: 14.5px;
  }
  .arr-b small {
    color: var(--ink-mute);
    font-size: 12.5px;
  }
  .back {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    border: 0;
    background: none;
    color: var(--ink-mute);
    cursor: pointer;
    padding: 4px 0 10px;
    font-size: 13.5px;
  }
  .facts {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1px;
    margin: 14px 0;
    background: var(--hairline);
    border: 1px solid var(--hairline);
    border-radius: var(--r-md);
    overflow: hidden;
  }
  .facts div {
    background: #fff;
    padding: 10px;
  }
  .facts small {
    display: block;
    font-size: 11px;
    color: var(--ink-mute);
  }
  .facts b {
    font-size: 17px;
    font-weight: 400;
  }
  .hint-9 {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    padding: 10px;
    background: var(--canvas-cream);
    border-radius: var(--r-md);
  }
  .acts {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 10px;
  }
  .label {
    margin: 14px 0 8px;
  }
  .qchips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .qc {
    padding: 6px 10px;
    border-radius: var(--r-pill);
    border: 1px solid var(--hairline);
    background: #fff;
    font-size: 13px;
    cursor: pointer;
    color: var(--ink-2);
  }
  .qc:hover {
    border-color: var(--primary);
    color: var(--primary);
  }
  .qc.off {
    cursor: default;
    color: var(--ink-mute);
    border-style: dashed;
  }
  .src {
    margin-top: 18px;
  }
  :global(.arr-label) {
    background: rgba(255, 255, 255, 0.9) !important;
    border: 0 !important;
    box-shadow: var(--shadow-1) !important;
    border-radius: 12px !important;
    padding: 2px 8px !important;
    font: 600 12px var(--font) !important;
    color: var(--ink) !important;
  }
  :global(.arr-label::before) {
    display: none;
  }
  :global(.poi-pin span) {
    display: block;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    border: 3px solid #fff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  }
  :global(.leaflet-container) {
    font-family: var(--font);
  }
</style>
