<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import DemandeDetail from './DemandeDetail.svelte';
  import { getDemande, currentUser, type Demande } from '../lib/store';

  let ref = $state('');
  let d: Demande | null = $state(null);
  let notFound = $state(false);
  let loading = $state(false);

  onMount(() => {
    const r = new URLSearchParams(location.search).get('ref');
    if (r) {
      ref = r;
      chercher();
    }
  });

  function chercher(e?: Event) {
    e?.preventDefault();
    if (!ref.trim()) return;
    loading = true;
    notFound = false;
    setTimeout(() => {
      d = getDemande(ref);
      notFound = !d;
      loading = false;
      if (d) history.replaceState(null, '', `?ref=${d.ref}`);
    }, 400);
  }
  let own = $derived(!!d && !!currentUser() && d.userId === currentUser()?.id);
</script>

<form class="sf card card-float" onsubmit={chercher}>
  <label for="ref" class="label">Numéro de dossier</label>
  <div class="row">
    <input id="ref" class="input tnum" bind:value={ref} placeholder="BG-2026-000000" autocapitalize="characters" autocomplete="off" />
    <button class="btn btn-primary" type="submit" disabled={loading}><Icon name="search" size={18} /> {loading ? '…' : 'Suivre'}</button>
  </div>
  <p class="caption">Le numéro figure sur votre reçu et dans le SMS de confirmation. Essayez : <button type="button" class="ex" onclick={() => { ref = 'BG-2026-020114'; chercher(); }}>BG-2026-020114</button></p>
</form>

{#if notFound}
  <div class="nf card">
    <Icon name="alert" size={24} />
    <div>
      <b>Aucun dossier trouvé</b>
      <p class="caption">Vérifiez le numéro (format BG-AAAA-000000 ou BM-AAAA-000000).</p>
    </div>
  </div>
{/if}

{#if d}
  <div class="res fade-up">
    <DemandeDetail bind:d showPrivate={own} />
    {#if !own}<p class="caption priv"><Icon name="lock" size={14} /> Pour voir le détail complet, connectez-vous avec le compte du demandeur.</p>{/if}
  </div>
{/if}

<div class="ussd card">
  <span class="icon-box"><Icon name="phoneMobile" /></span>
  <div>
    <b>Pas d’Internet ?</b>
    <p class="caption">Bientôt : composez <b class="tnum">*236*1*numéro#</b> depuis n’importe quel téléphone, ou envoyez votre numéro de dossier par SMS au <b class="tnum">1316</b>.</p>
  </div>
</div>

<style>
  .sf {
    padding: 20px;
  }
  .row {
    display: flex;
    gap: 8px;
    margin: 8px 0 10px;
  }
  .row .input {
    flex: 1;
    min-width: 0;
    text-transform: uppercase;
    font-size: 17px;
    letter-spacing: 0.5px;
  }
  .sf p {
    margin: 0;
  }
  .ex {
    border: 0;
    background: none;
    color: var(--primary);
    padding: 0;
    cursor: pointer;
    font: inherit;
  }
  .nf {
    display: flex;
    gap: 12px;
    margin-top: 16px;
    padding: 16px;
    color: var(--warning);
    background: var(--warning-bg);
    border: 0;
  }
  .nf b {
    color: var(--ink);
    font-weight: 500;
  }
  .nf p {
    margin: 2px 0 0;
  }
  .res {
    margin-top: 20px;
  }
  .priv {
    display: flex;
    gap: 6px;
    align-items: center;
    justify-content: center;
    margin-top: 10px;
  }
  .ussd {
    display: flex;
    gap: 14px;
    margin-top: 24px;
    padding: 18px;
    background: var(--canvas-soft);
    border: 0;
  }
  .ussd b {
    font-weight: 500;
  }
  .ussd p {
    margin: 4px 0 0;
  }
</style>
