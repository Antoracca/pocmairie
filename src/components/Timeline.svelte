<script lang="ts">
  import { STATUTS, ETAPES, dateFr, type Demande } from '../lib/store';
  let { d }: { d: Demande } = $props();
  let step = $derived(STATUTS[d.statut].step);
  let warn = $derived(d.statut === 'a_completer' || d.statut === 'rejetee');
</script>

<div class="prog" aria-label="Avancement du dossier">
  {#each ETAPES as e, i}
    <div class="st" class:done={i + 1 < step || (i + 1 === step && d.statut === 'delivree')} class:now={i + 1 === step && d.statut !== 'delivree'} class:warn={warn && i + 1 === step}>
      <span class="b"></span>
      <span class="l">{e}</span>
    </div>
  {/each}
</div>

<ol class="tl">
  {#each [...d.historique].reverse() as h, i}
    <li class:first={i === 0}>
      <span class="dot tone-{STATUTS[h.statut].tone}"></span>
      <div>
        <p class="t">{STATUTS[h.statut].label}</p>
        {#if h.note}<p class="n">{h.note}</p>{/if}
        <p class="m tnum">{dateFr(h.date, true)}{h.agent ? ' · ' + h.agent : ''}</p>
      </div>
    </li>
  {/each}
</ol>

<style>
  .prog {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 4px;
    margin: 4px 0 22px;
  }
  .st { display: flex; flex-direction: column; gap: 6px; }
  .b { height: 5px; border-radius: 3px; background: var(--hairline); }
  .done .b { background: var(--primary); }
  .now .b { background: linear-gradient(90deg, var(--primary) 0%, var(--primary-subdued) 100%); }
  .warn .b { background: #f2a33a; }
  .l { font-size: 11px; color: var(--ink-mute); line-height: 1.2; }
  .done .l, .now .l { color: var(--ink); }
  .tl { list-style: none; margin: 0; padding: 0; }
  .tl li { position: relative; display: flex; gap: 14px; padding-bottom: 18px; }
  .tl li:not(:last-child)::before { content: ''; position: absolute; left: 6px; top: 16px; bottom: 0; width: 1px; background: var(--hairline); }
  .dot { flex-shrink: 0; width: 13px; height: 13px; margin-top: 4px; border-radius: 50%; background: var(--ink-mute); }
  .first .dot { box-shadow: 0 0 0 4px var(--primary-tint); }
  .tone-success { background: var(--success); }
  .tone-info { background: var(--primary); }
  .tone-warning { background: #e58a00; }
  .tone-danger { background: var(--danger); }
  .tone-neutral { background: var(--ink-2); }
  .t { margin: 0; font-weight: 500; font-size: 14.5px; }
  .n { margin: 2px 0 0; font-size: 14px; color: var(--ink-2); }
  .m { margin: 2px 0 0; font-size: 12.5px; color: var(--ink-mute); }
</style>
