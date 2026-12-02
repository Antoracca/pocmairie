<script lang="ts">
  import Icon from './Icon.svelte';
  import Qr from './Qr.svelte';
  import Timeline from './Timeline.svelte';
  import StatusPill from './StatusPill.svelte';
  import { STATUTS, fcfa, dateFr, simulerAvancement, completerPiece, toast, type Demande } from '../lib/store';

  let { d = $bindable(), showPrivate = true }: { d: Demande; showPrivate?: boolean } = $props();

  function avancer() {
    const n = simulerAvancement(d.ref);
    if (n) {
      d = { ...n };
      toast(`SMS envoyé : « ${STATUTS[n.statut].label} »`, 'success');
    }
  }
  function onFile(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    completerPiece(d.ref, f.name);
    d = { ...d, statut: 'en_instruction', pieces: [...d.pieces, f.name], historique: [...d.historique, { statut: 'en_instruction', date: new Date().toISOString(), note: `Pièce ajoutée : ${f.name}` }] };
    toast('Pièce envoyée, votre dossier reprend son traitement.', 'success');
  }
  let lastNote = $derived([...d.historique].reverse().find((h) => h.note)?.note);
</script>

<article class="dd card card-float">
  <header>
    <div>
      <p class="caption tnum">{d.ref}</p>
      <h2 class="heading-lg">{d.serviceTitre}</h2>
      <p class="caption">Déposée le {dateFr(d.createdAt)} · {d.commune === 'bimbo' ? 'Commune de Bimbo' : 'Ville de Bangui'}</p>
    </div>
    <StatusPill statut={d.statut} />
  </header>

  <div class="status-box tone-{STATUTS[d.statut].tone}">
    <b>{STATUTS[d.statut].label}</b>
    <p>{STATUTS[d.statut].desc}</p>
    {#if lastNote && (d.statut === 'a_completer' || d.statut === 'prete' || d.statut === 'rejetee')}<p class="note">« {lastNote} »</p>{/if}
    {#if d.statut === 'a_completer' && showPrivate}
      <label class="btn btn-primary btn-sm up">
        <Icon name="upload" size={16} /> Envoyer la pièce demandée
        <input type="file" accept="image/*,application/pdf" capture="environment" class="sr-only" onchange={onFile} />
      </label>
    {/if}
  </div>

  <Timeline {d} />

  {#if d.statut === 'prete' || d.statut === 'validee' || d.statut === 'delivree'}
    <div class="retrait">
      <Qr value={`MC|${d.ref}|${d.codeVerification}`} size={110} />
      <div>
        <p class="caption">Code de retrait</p>
        <p class="code tnum">{d.codeVerification}</p>
        <p class="caption">Présentez ce QR code et votre pièce d’identité au guichet : <b>{d.retrait.lieu}</b>.</p>
      </div>
    </div>
  {/if}

  {#if showPrivate}
    <dl class="rows">
      <div><dt>Demandeur</dt><dd>{d.demandeur.nom}</dd></div>
      <div><dt>Retrait</dt><dd>{d.retrait.lieu}</dd></div>
      <div><dt>Paiement</dt><dd class="tnum">{d.paiement.statut === 'gratuit' ? 'Gratuit' : `${fcfa(d.paiement.montant)} · ${d.paiement.statut === 'paye' ? 'payé (' + d.paiement.mode + ')' : 'à régler'}`}</dd></div>
      {#if d.paiement.reference}<div><dt>Transaction</dt><dd class="tnum">{d.paiement.reference}</dd></div>{/if}
      <div><dt>Pièces</dt><dd>{d.pieces.join(', ') || 'Aucune'}</dd></div>
    </dl>
  {/if}

  {#if d.statut !== 'delivree' && d.statut !== 'rejetee'}
    <div class="demo-bar">
      <span><Icon name="sparkles" size={16} /> Démo : simuler le travail de l’agent municipal</span>
      <button class="btn btn-dark btn-sm" onclick={avancer}>Étape suivante</button>
    </div>
  {/if}
</article>

<style>
  .dd {
    padding: 20px;
  }
  @media (min-width: 768px) {
    .dd {
      padding: 28px;
    }
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 16px;
  }
  header p,
  header h2 {
    margin: 0 0 4px;
  }
  .status-box {
    padding: 14px 16px;
    border-radius: var(--r-md);
    margin-bottom: 20px;
    background: var(--info-bg);
  }
  .status-box b {
    font-weight: 500;
  }
  .status-box p {
    margin: 4px 0 0;
    font-size: 14px;
    color: var(--ink-2);
  }
  .status-box .note {
    font-style: italic;
  }
  .tone-success {
    background: var(--success-bg);
  }
  .tone-warning {
    background: var(--warning-bg);
  }
  .tone-danger {
    background: var(--danger-bg);
  }
  .tone-neutral {
    background: var(--canvas-soft);
  }
  .up {
    margin-top: 12px;
    cursor: pointer;
  }
  .retrait {
    display: flex;
    gap: 16px;
    align-items: center;
    padding: 16px;
    border: 1px dashed var(--hairline-input);
    border-radius: var(--r-lg);
    background: var(--canvas-soft);
    margin: 4px 0 16px;
  }
  .retrait p {
    margin: 0;
  }
  .code {
    font-size: 22px;
    letter-spacing: 2px;
    color: var(--primary);
    margin: 2px 0 6px !important;
  }
  .rows {
    margin: 8px 0 0;
    border-top: 1px solid var(--hairline);
  }
  .rows div {
    display: grid;
    grid-template-columns: 110px 1fr;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--hairline);
    font-size: 14px;
  }
  dt {
    color: var(--ink-mute);
  }
  dd {
    margin: 0;
    word-break: break-word;
  }
  .demo-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    margin-top: 18px;
    padding: 12px 14px;
    border-radius: var(--r-md);
    background: var(--canvas-cream);
    font-size: 13.5px;
  }
  .demo-bar span {
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }
</style>
