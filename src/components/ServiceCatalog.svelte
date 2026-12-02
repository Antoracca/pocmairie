<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';

  type S = { id: string; icon: string; titre: string; categorie: string; description: string; delai: string; montant: number; en_ligne: string; public: string[] };
  type C = { label: string; court: string; icon: string; color: string };
  let { services, categories, order, pictos }: { services: S[]; categories: Record<string, C>; order: string[]; pictos: Record<string, string> } = $props();

  let q = $state('');
  let cat = $state('all');
  let dispo = $state<'all' | 'disponible' | 'bientot'>('all');
  let pub = $state('all');

  onMount(() => {
    const p = new URLSearchParams(location.search);
    q = p.get('q') ?? '';
    const c = p.get('cat');
    if (c && categories[c]) cat = c;
  });

  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  let filtered = $derived.by(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return services.filter((s) => {
      if (cat !== 'all' && s.categorie !== cat) return false;
      if (dispo !== 'all' && s.en_ligne !== dispo) return false;
      if (pub !== 'all' && !s.public.includes(pub)) return false;
      if (!words.length) return true;
      const hay = norm(s.titre + ' ' + s.description + ' ' + categories[s.categorie].label);
      return words.every((w) => hay.includes(w));
    });
  });

  let groups = $derived(order.map((c) => ({ c, items: filtered.filter((s) => s.categorie === c) })).filter((g) => g.items.length));
  const count = (c: string) => services.filter((s) => s.categorie === c).length;
  const fmt = (n: number) => (n ? new Intl.NumberFormat('fr-FR').format(n) + ' FCFA' : 'Gratuit');

  function syncUrl() {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (cat !== 'all') p.set('cat', cat);
    history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
  }
  $effect(() => {
    q;
    cat;
    syncUrl();
  });
</script>

<div class="bar">
  <label class="search">
    <Icon name="search" size={20} />
    <input type="search" bind:value={q} placeholder="Rechercher : naissance, patente, moto…" aria-label="Rechercher une démarche" />
    {#if q}<button type="button" class="clear" onclick={() => (q = '')} aria-label="Effacer"><Icon name="x" size={16} /></button>{/if}
  </label>

  <div class="chips" role="toolbar" aria-label="Catégories">
    <button class="chip" aria-pressed={cat === 'all'} onclick={() => (cat = 'all')}>Toutes <span class="count">{services.length}</span></button>
    {#each order as c}
      <button class="chip" aria-pressed={cat === c} onclick={() => (cat = c)}>
        {categories[c].court} <span class="count">{count(c)}</span>
      </button>
    {/each}
  </div>

  <div class="filters">
    <div class="seg" role="radiogroup" aria-label="Disponibilité">
      <button role="radio" aria-checked={dispo === 'all'} onclick={() => (dispo = 'all')}>Tout</button>
      <button role="radio" aria-checked={dispo === 'disponible'} onclick={() => (dispo = 'disponible')}>En ligne</button>
      <button role="radio" aria-checked={dispo === 'bientot'} onclick={() => (dispo = 'bientot')}>À venir</button>
    </div>
    <select class="select pubsel" bind:value={pub} aria-label="Public">
      <option value="all">Tous publics</option>
      <option value="citoyen">Particuliers</option>
      <option value="entreprise">Entreprises</option>
      <option value="association">Associations</option>
    </select>
  </div>
</div>

<p class="caption result" aria-live="polite">{filtered.length} démarche{filtered.length > 1 ? 's' : ''}</p>

{#if groups.length === 0}
  <div class="empty card">
    <Icon name="search" size={28} />
    <p class="heading-md">Aucune démarche trouvée</p>
    <p class="mute">Essayez un autre mot, ou demandez de l’aide à la mairie.</p>
    <a class="btn btn-secondary btn-sm" href="/demarche/demande-audience-reclamation">Poser une question à la mairie</a>
  </div>
{/if}

{#each groups as g (g.c)}
  <section class="grp">
    <h2 class="grp-h">
      <span class="dot"></span>
      {categories[g.c].label}
      <span class="caption">{g.items.length}</span>
    </h2>
    <div class="list">
      {#each g.items as s (s.id)}
        <a class="item" href={`/services/${s.id}`}>
          <span class="ib ico ico-green">{@html pictos[s.icon]}</span>
          <span class="txt">
            <span class="t">{s.titre}</span>
            <span class="meta">
              {#if s.en_ligne === 'bientot'}
                <span class="pill pill-soon">Bientôt en ligne</span>
              {:else}
                <span class="pill pill-success pill-dot">En ligne</span>
              {/if}
              <span class="tnum">{fmt(s.montant)}</span>
            </span>
          </span>
          <Icon name="chevronRight" size={18} class="chev" />
        </a>
      {/each}
    </div>
  </section>
{/each}

<style>
  .bar {
    position: sticky;
    top: var(--header-h);
    z-index: 20;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    margin: 0 calc(-1 * var(--s-4));
    padding: 10px var(--s-4) 12px;
    border-bottom: 1px solid var(--hairline);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 14px;
    min-height: 48px;
    border: 1px solid var(--hairline-input);
    border-radius: var(--r-pill);
    color: var(--ink-mute);
    background: #fff;
  }
  .search:focus-within {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(83, 58, 253, 0.12);
  }
  .search input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    font-size: 16px;
    background: none;
    color: var(--ink);
  }
  .clear {
    border: 0;
    background: var(--canvas-soft);
    border-radius: 50%;
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    cursor: pointer;
    color: var(--ink-mute);
  }
  .filters {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .seg {
    display: inline-flex;
    padding: 3px;
    border-radius: var(--r-pill);
    background: var(--canvas-soft);
    border: 1px solid var(--hairline);
  }
  .seg button {
    border: 0;
    background: none;
    padding: 7px 12px;
    border-radius: var(--r-pill);
    font-size: 13.5px;
    color: var(--ink-2);
    cursor: pointer;
  }
  .seg button[aria-checked='true'] {
    background: #fff;
    color: var(--ink);
    box-shadow: var(--shadow-1);
  }
  .pubsel {
    min-height: 38px;
    padding: 6px 34px 6px 12px;
    font-size: 14px;
    border-radius: var(--r-pill);
    width: auto;
    border-color: var(--hairline);
  }
  .result {
    margin: 14px 0 4px;
  }
  .grp {
    margin-top: 18px;
  }
  .grp-h {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 15px;
    font-weight: 500;
    margin-bottom: 10px;
  }
  .dot {
    width: 18px;
    height: 2px;
    border-radius: 2px;
    background: var(--bangui);
  }
  .list {
    display: grid;
    gap: 8px;
  }
  @media (min-width: 768px) {
    .list {
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
  }
  .item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: var(--r-lg);
    border: 1px solid var(--hairline);
    background: #fff;
    color: var(--ink);
    transition: all 0.15s ease;
  }
  .item:hover {
    border-color: var(--primary-subdued);
    box-shadow: var(--shadow-1);
    color: var(--ink);
  }
  .ib {
    display: grid;
    place-items: center;
    width: 32px;
    height: 40px;
    flex-shrink: 0;
  }
  .ib :global(svg) {
    width: 26px;
    height: 26px;
  }
  .txt {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .t {
    font-size: 15px;
    font-weight: 450;
    line-height: 1.3;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--ink-mute);
  }
  .meta .pill {
    font-size: 11px;
    padding: 2px 8px;
  }
  .item :global(.chev) {
    color: var(--ink-mute);
  }
  .empty {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    margin-top: 16px;
    color: var(--ink-mute);
  }
  .empty p {
    margin: 0;
  }
</style>
