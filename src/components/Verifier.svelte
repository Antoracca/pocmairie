<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import { verifierDocument, dateFr, type Demande } from '../lib/store';

  let code = $state('');
  let res: Demande | null = $state(null);
  let tried = $state(false);

  onMount(() => {
    const c = new URLSearchParams(location.search).get('code');
    if (c) {
      code = c;
      check();
    }
  });
  function check(e?: Event) {
    e?.preventDefault();
    res = verifierDocument(code);
    tried = true;
  }
</script>

<form class="card card-float vf" onsubmit={check}>
  <label for="c" class="label">Code de vérification ou numéro de dossier</label>
  <div class="row">
    <input id="c" class="input tnum" bind:value={code} placeholder="Ex. 018243X9" autocapitalize="characters" />
    <button class="btn btn-primary" type="submit">Vérifier</button>
  </div>
  <p class="caption">Le code figure sous le QR code du document. Exemple : <button type="button" class="ex" onclick={() => { code = 'BG-2026-018243'; check(); }}>BG-2026-018243</button></p>
</form>

{#if tried}
  {#if res}
    <div class="result valid fade-up">
      <div class="seal"><Icon name="shield" size={30} /></div>
      <div>
        <p class="t">Document authentique</p>
        <p>Délivré par la Mairie de {res.commune === 'bimbo' ? 'Bimbo' : 'Bangui'} · {res.serviceTitre}</p>
        <dl>
          <div><dt>Titulaire</dt><dd>{res.demandeur.nom.replace(/(\S)\S+$/, '$1.')}</dd></div>
          <div><dt>Dossier</dt><dd class="tnum">{res.ref}</dd></div>
          <div><dt>Émis le</dt><dd>{dateFr(res.updatedAt)}</dd></div>
        </dl>
      </div>
    </div>
  {:else}
    <div class="result invalid fade-up">
      <div class="seal"><Icon name="alert" size={30} /></div>
      <div>
        <p class="t">Document non reconnu</p>
        <p>Ce code ne correspond à aucun document délivré. Le document peut être falsifié : contactez la mairie.</p>
      </div>
    </div>
  {/if}
{/if}

<style>
  .vf { padding: 20px; }
  .row { display: flex; gap: 8px; margin: 8px 0 10px; }
  .row .input { flex: 1; min-width: 0; text-transform: uppercase; font-size: 17px; }
  .vf p { margin: 0; }
  .ex { border: 0; background: none; color: var(--primary); padding: 0; cursor: pointer; font: inherit; }
  .result { display: flex; gap: 16px; margin-top: 18px; padding: 20px; border-radius: var(--r-lg); }
  .valid { background: var(--success-bg); }
  .invalid { background: var(--danger-bg); }
  .seal { flex-shrink: 0; width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; background: #fff; }
  .valid .seal { color: var(--success); }
  .invalid .seal { color: var(--danger); }
  .t { margin: 0 0 4px; font-size: 18px; font-weight: 500; }
  .result p { margin: 0; font-size: 14.5px; }
  dl { margin: 10px 0 0; display: grid; gap: 4px; font-size: 14px; }
  dl div { display: flex; gap: 8px; }
  dt { color: var(--ink-mute); min-width: 70px; }
  dd { margin: 0; }
</style>
