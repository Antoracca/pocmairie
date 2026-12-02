<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import Qr from './Qr.svelte';
  import { currentUser, createDemande, getCommune, fcfa, toast, normalisePhone, type Demande, type User } from '../lib/store';
  import type { Champ } from '../data/services';

  type Svc = { id: string; titre: string; categorie: string; pieces: string[]; montant: number; indicatif: boolean; delai: string; service: string };
  let { service, champs }: { service: Svc; champs: Champ[] } = $props();

  const ETAPES = ['Demandeur', 'Détails', 'Pièces', 'Paiement', 'Envoi'];
  let step = $state(0);
  let user: User | null = $state(null);
  let commune = $state<'bangui' | 'bimbo'>('bangui');

  let demandeur = $state({ nom: '', telephone: '', email: '', arrondissement: '' });
  let donnees: Record<string, string> = $state({});
  let pieces: (string | null)[] = $state([]);
  let retrait = $state('');
  let paiement = $state(service.montant ? 'Orange Money' : 'Aucun');
  let telPaiement = $state('');
  let payStatus: 'idle' | 'pending' | 'ok' = $state('idle');
  let accepte = $state(false);
  let errors: Record<string, string> = $state({});
  let result: Demande | null = $state(null);
  let sending = $state(false);

  const DRAFT = `mb:draft:${service.id}`;
  const ARR = ['1er', '2e', '3e', '4e', '5e', '6e', '7e', '8e', '9e'].map((n) => `${n} arrondissement`);

  let lieux = $derived(
    commune === 'bimbo'
      ? ['Mairie de Bimbo, guichet unique', 'Centre d’état civil secondaire de Bimbo', 'Livraison à domicile (+1 000 FCFA)']
      : ['Hôtel de ville, centre principal', ...ARR.map((a) => `Mairie du ${a}`), 'Livraison à domicile (+1 000 FCFA)'],
  );
  let total = $derived(service.montant + (retrait.startsWith('Livraison') ? 1000 : 0));

  onMount(() => {
    user = currentUser();
    commune = getCommune();
    pieces = service.pieces.map(() => null);
    if (user) {
      demandeur = { nom: `${user.prenom} ${user.nom}`, telephone: user.telephone, email: user.email ?? '', arrondissement: user.arrondissement ?? '' };
      telPaiement = user.telephone;
      if (donnees.nom === undefined && champs.some((c) => c.name === 'nom')) {
        donnees = { pour: 'Moi-même', nom: user.nom, prenom: user.prenom, dateNaissance: user.dateNaissance ?? '', lieuNaissance: user.lieuNaissance ?? '' };
      }
      retrait = user.arrondissement && commune === 'bangui' ? `Mairie du ${user.arrondissement}` : lieux[0];
    } else retrait = lieux[0];
    for (const c of champs) if (c.type === 'select' && !donnees[c.name] && c.options) donnees[c.name] = c.options[0];
    // reprise du brouillon
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT) || 'null');
      if (draft) {
        donnees = { ...donnees, ...draft.donnees };
        if (!user) demandeur = { ...demandeur, ...draft.demandeur };
        step = Math.min(draft.step ?? 0, 3);
        toast('Brouillon restauré : vous reprenez là où vous vous étiez arrêté.', 'info');
      }
    } catch {}
  });

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT, JSON.stringify({ donnees, demandeur, step }));
    } catch {}
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (demandeur.nom.trim().length < 3) e.nom = 'Indiquez votre nom complet';
      if (normalisePhone(demandeur.telephone).length !== 8) e.telephone = 'Numéro à 8 chiffres (ex. 72 00 00 00)';
    }
    if (step === 1) {
      for (const c of champs) if (c.required && !String(donnees[c.name] ?? '').trim()) e[c.name] = 'Champ obligatoire';
    }
    if (step === 2) {
      if (!pieces[0]) e.piece0 = 'Ajoutez au moins la première pièce';
    }
    if (step === 3) {
      if (service.montant && paiement !== 'Au guichet' && payStatus !== 'ok') e.pay = 'Validez le paiement pour continuer';
    }
    if (step === 4 && !accepte) e.accepte = 'Merci de confirmer l’exactitude des informations';
    errors = e;
    if (Object.keys(e).length) {
      toast('Certains champs sont à vérifier', 'warning');
      return false;
    }
    return true;
  }

  function next() {
    if (!validate()) return;
    step = Math.min(step + 1, ETAPES.length - 1);
    saveDraft();
    scrollTo({ top: 0, behavior: 'smooth' });
  }
  function prev() {
    step = Math.max(0, step - 1);
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  function onFile(i: number, ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (f) {
      pieces[i] = f.name;
      toast(`« ${f.name} » ajouté (${Math.max(1, Math.round(f.size / 1024))} Ko)`, 'success');
    }
  }
  function demoPiece(i: number) {
    pieces[i] = `photo_${service.pieces[i].split(/[ ,(/]/)[0].toLowerCase()}_${i + 1}.jpg`;
  }

  function payer() {
    if (normalisePhone(telPaiement).length !== 8) {
      errors = { telPay: 'Numéro Mobile Money invalide' };
      return;
    }
    errors = {};
    payStatus = 'pending';
    setTimeout(() => {
      payStatus = 'ok';
      toast(`Paiement de ${fcfa(total)} confirmé`, 'success');
    }, 2600);
  }

  function envoyer() {
    if (!validate()) return;
    sending = true;
    setTimeout(() => {
      const pay = !service.montant
        ? { mode: 'Gratuit', montant: 0, statut: 'gratuit' as const }
        : paiement === 'Au guichet'
          ? { mode: 'Au guichet', montant: total, statut: 'attente' as const }
          : { mode: paiement, montant: total, statut: 'paye' as const, reference: (paiement === 'Orange Money' ? 'OM' : paiement.startsWith('Telecel') ? 'TM' : 'MV') + Math.floor(1e8 + Math.random() * 9e8) };
      const d = createDemande({
        serviceId: service.id,
        serviceTitre: service.titre,
        categorie: service.categorie,
        commune,
        arrondissement: demandeur.arrondissement || undefined,
        demandeur: { nom: demandeur.nom, telephone: normalisePhone(demandeur.telephone) },
        donnees,
        pieces: pieces.filter(Boolean) as string[],
        paiement: pay,
        retrait: { mode: retrait.startsWith('Livraison') ? 'Livraison' : 'Guichet', lieu: retrait },
      });
      localStorage.removeItem(DRAFT);
      result = d;
      sending = false;
      scrollTo({ top: 0, behavior: 'smooth' });
    }, 900);
  }

  function copier() {
    if (result) navigator.clipboard?.writeText(result.ref).then(() => toast('Numéro copié', 'success'));
  }
  function partager() {
    if (!result) return;
    const text = `Ma demande « ${service.titre} » à la mairie : ${result.ref}. Suivi : ${location.origin}/suivi?ref=${result.ref}`;
    if (navigator.share) navigator.share({ title: 'Mairie Connect', text }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }

  const label = (c: Champ) => c.label + (c.required ? ' *' : '');
</script>

{#if result}
  <div class="done fade-up">
    <div class="ok-ico"><Icon name="checkCircle" size={40} /></div>
    <h2 class="display-md">Demande envoyée&nbsp;!</h2>
    <p class="mute">Un SMS de confirmation a été envoyé au <b class="tnum">+236 {result.demandeur.telephone.replace(/(\d{2})(?=\d)/g, '$1 ')}</b>.</p>

    <div class="receipt card card-float">
      <div class="r-top">
        <div>
          <p class="caption">Numéro de dossier</p>
          <p class="ref tnum">{result.ref}</p>
        </div>
        <Qr value={`${location.origin}/suivi?ref=${result.ref}`} size={96} />
      </div>
      <dl class="r-rows">
        <div><dt>Démarche</dt><dd>{service.titre}</dd></div>
        <div><dt>Retrait</dt><dd>{result.retrait.lieu}</dd></div>
        <div><dt>Paiement</dt><dd class="tnum">{result.paiement.statut === 'gratuit' ? 'Gratuit' : `${fcfa(result.paiement.montant)} · ${result.paiement.statut === 'paye' ? 'payé (' + result.paiement.mode + ')' : 'à régler au guichet'}`}</dd></div>
        {#if result.paiement.reference}<div><dt>Réf. transaction</dt><dd class="tnum">{result.paiement.reference}</dd></div>{/if}
        <div><dt>Délai estimé</dt><dd>{service.delai}</dd></div>
      </dl>
      <div class="r-actions">
        <button class="btn btn-ghost btn-sm" onclick={copier}><Icon name="copy" size={16} /> Copier</button>
        <button class="btn btn-ghost btn-sm" onclick={partager}><Icon name="share" size={16} /> Partager</button>
        <button class="btn btn-ghost btn-sm" onclick={() => print()}><Icon name="download" size={16} /> Reçu</button>
      </div>
    </div>

    <div class="done-ctas">
      <a class="btn btn-primary btn-block" href={user ? `/mon-espace/demande?ref=${result.ref}` : `/suivi?ref=${result.ref}`}>Suivre mon dossier</a>
      {#if !user}
        <a class="btn btn-secondary btn-block" href="/inscription">Créer un compte pour retrouver mes demandes</a>
      {/if}
      <a class="btn btn-ghost btn-block" href="/services">Faire une autre démarche</a>
    </div>
  </div>
{:else}
  <div class="wiz">
    <ol class="steps" aria-label="Étapes">
      {#each ETAPES as e, i}
        <li class:done={i < step} class:now={i === step}>
          <span class="n tnum">{#if i < step}<Icon name="check" size={13} />{:else}{i + 1}{/if}</span>
          <span class="l">{e}</span>
        </li>
      {/each}
    </ol>

    <div class="panel card">
      {#if step === 0}
        <h2 class="heading-lg">Vos coordonnées</h2>
        {#if user}
          <div class="me">
            <span class="av">{user.prenom[0]}{user.nom[0]}</span>
            <div><b>{user.prenom} {user.nom}</b><p class="caption tnum">+236 {user.telephone} · {user.quartier ?? ''}</p></div>
            <span class="pill pill-success pill-dot">Connecté</span>
          </div>
        {:else}
          <div class="hint-box">
            <Icon name="user" size={18} />
            <span>Vous avez un compte ? <a href={`/connexion?next=${encodeURIComponent('/demarche/' + service.id)}`}>Connectez-vous</a> pour pré-remplir le formulaire.</span>
          </div>
        {/if}
        <div class="fields">
          <div class="field full">
            <label for="d-nom">Nom complet *</label>
            <input id="d-nom" class="input" bind:value={demandeur.nom} aria-invalid={!!errors.nom} autocomplete="name" />
            {#if errors.nom}<span class="error-text">{errors.nom}</span>{/if}
          </div>
          <div class="field">
            <label for="d-tel">Téléphone *</label>
            <div class="tel">
              <span class="cc">+236</span>
              <input id="d-tel" class="input" type="tel" inputmode="numeric" bind:value={demandeur.telephone} placeholder="72 00 00 00" aria-invalid={!!errors.telephone} autocomplete="tel-national" />
            </div>
            {#if errors.telephone}<span class="error-text">{errors.telephone}</span>{:else}<span class="hint">Pour recevoir les SMS de suivi</span>{/if}
          </div>
          <div class="field">
            <label for="d-arr">{commune === 'bimbo' ? 'Secteur' : 'Arrondissement'}</label>
            <select id="d-arr" class="select" bind:value={demandeur.arrondissement}>
              <option value="">Choisir…</option>
              {#if commune === 'bimbo'}
                {#each ['Bimbo centre', 'Bimbo 2', 'Bimbo 3', 'Bimbo 4', 'Bimbo 5', 'Autre'] as a}<option>{a}</option>{/each}
              {:else}
                {#each ARR as a}<option>{a}</option>{/each}
              {/if}
            </select>
          </div>
          <div class="field full">
            <label for="d-mail">E-mail (facultatif)</label>
            <input id="d-mail" class="input" type="email" bind:value={demandeur.email} autocomplete="email" />
          </div>
        </div>
      {:else if step === 1}
        <h2 class="heading-lg">Détails de la demande</h2>
        <p class="caption">Les champs marqués * sont obligatoires.</p>
        <div class="fields">
          {#each champs as c (c.name)}
            <div class="field" class:full={!c.half}>
              <label for={'f-' + c.name}>{label(c)}</label>
              {#if c.type === 'select'}
                <select id={'f-' + c.name} class="select" bind:value={donnees[c.name]}>
                  {#each c.options ?? [] as o}<option>{o}</option>{/each}
                </select>
              {:else if c.type === 'textarea'}
                <textarea id={'f-' + c.name} class="textarea" bind:value={donnees[c.name]} aria-invalid={!!errors[c.name]}></textarea>
              {:else}
                <input id={'f-' + c.name} class="input" type={c.type} inputmode={c.type === 'number' ? 'numeric' : undefined} placeholder={c.placeholder ?? ''} bind:value={donnees[c.name]} aria-invalid={!!errors[c.name]} />
              {/if}
              {#if errors[c.name]}<span class="error-text">{errors[c.name]}</span>{:else if c.hint}<span class="hint">{c.hint}</span>{/if}
            </div>
          {/each}
        </div>
      {:else if step === 2}
        <h2 class="heading-lg">Pièces justificatives</h2>
        <p class="caption">Joignez une image ou un PDF pour chaque justificatif. En démonstration, seul le nom du fichier est conservé sur cet appareil.</p>
        <ul class="up-list">
          {#each service.pieces as p, i}
            <li class:ok={pieces[i]}>
              <div class="up-txt">
                <span class="up-n tnum">{i + 1}</span>
                <span>{p}{#if i === 0} <b class="req">*</b>{/if}</span>
              </div>
              {#if pieces[i]}
                <div class="up-file">
                  <Icon name="checkCircle" size={18} />
                  <span class="fname">{pieces[i]}</span>
                  <button type="button" class="link" onclick={() => (pieces[i] = null)}>Retirer</button>
                </div>
              {:else}
                <div class="up-btns">
                  <label class="btn btn-secondary btn-sm">
                    <Icon name="camera" size={16} /> Photo
                    <input type="file" accept="image/*" capture="environment" class="sr-only" onchange={(e) => onFile(i, e)} />
                  </label>
                  <label class="upload-control">
                    <Icon name="upload" size={20} /> Choisir un fichier
                    <input type="file" accept="image/*,application/pdf" class="sr-only" onchange={(e) => onFile(i, e)} />
                  </label>
                  <button type="button" class="link demo" onclick={() => demoPiece(i)}>Exemple (démo)</button>
                </div>
              {/if}
            </li>
          {/each}
        </ul>
        {#if errors.piece0}<p class="error-text">{errors.piece0}</p>{/if}
      {:else if step === 3}
        <h2 class="heading-lg">Retrait et paiement</h2>
        <div class="field full" style="margin-top:16px">
          <label for="r-lieu">Où souhaitez-vous retirer votre document ?</label>
          <select id="r-lieu" class="select" bind:value={retrait}>
            {#each lieux as l}<option>{l}</option>{/each}
          </select>
        </div>

        {#if service.montant}
          <div class="total">
            <span>Total à payer</span>
            <b class="tnum">{fcfa(total)}</b>
          </div>
          {#if service.indicatif}<p class="caption" style="margin:-6px 0 12px">Montant indicatif pour la démonstration. Barème officiel à confirmer par la mairie.</p>{/if}
          <div class="pays" role="radiogroup" aria-label="Mode de paiement">
            {#each [{ k: 'Orange Money', c: '#ff7900', s: 'OM' }, { k: 'Telecel Money', c: '#e30613', s: 'TM' }, { k: 'Moov Africa Money', c: '#0066b3', s: 'MV' }, { k: 'Au guichet', c: '#1c1e54', s: 'G' }] as p}
              <button type="button" role="radio" aria-checked={paiement === p.k} class="pay" onclick={() => { paiement = p.k; payStatus = 'idle'; }} disabled={payStatus === 'pending'}>
                <span class="logo" style="background:{p.c}">{p.s}</span>
                <span>{p.k}</span>
                <span class="radio"></span>
              </button>
            {/each}
          </div>
          {#if paiement !== 'Au guichet'}
            <div class="mm card">
              {#if payStatus === 'ok'}
                <div class="paid"><Icon name="checkCircle" size={22} /> <span>Paiement confirmé : <b class="tnum">{fcfa(total)}</b> via {paiement}</span></div>
              {:else if payStatus === 'pending'}
                <div class="pending">
                  <span class="spin"></span>
                  <div>
                    <b>Confirmez sur votre téléphone</b>
                    <p class="caption">Une demande de paiement a été envoyée au +236 {telPaiement}. Composez votre code secret {paiement}.</p>
                  </div>
                </div>
              {:else}
                <div class="field">
                  <label for="p-tel">Numéro {paiement}</label>
                  <div class="tel">
                    <span class="cc">+236</span>
                    <input id="p-tel" class="input" type="tel" inputmode="numeric" bind:value={telPaiement} placeholder="72 00 00 00" />
                  </div>
                  {#if errors.telPay}<span class="error-text">{errors.telPay}</span>{/if}
                </div>
                <button type="button" class="btn btn-primary btn-block" style="margin-top:12px" onclick={payer}>Payer {fcfa(total)}</button>
                <p class="caption center">Paiement simulé, aucune somme n’est débitée (démonstration).</p>
              {/if}
            </div>
          {:else}
            <p class="hint-box"><Icon name="info" size={18} /> <span>Vous réglerez au guichet lors du retrait. Le traitement démarre après paiement.</span></p>
          {/if}
          {#if errors.pay}<p class="error-text">{errors.pay}</p>{/if}
        {:else}
          <div class="hint-box free"><Icon name="checkCircle" size={18} /> <span>Cette démarche est <b>gratuite</b>.</span></div>
        {/if}
      {:else}
        <h2 class="heading-lg">Vérifiez et envoyez</h2>
        <dl class="recap">
          <div><dt>Démarche</dt><dd>{service.titre}</dd></div>
          <div><dt>Demandeur</dt><dd>{demandeur.nom} · <span class="tnum">+236 {demandeur.telephone}</span></dd></div>
          {#each champs.filter((c) => donnees[c.name]) as c}
            <div><dt>{c.label}</dt><dd>{c.type === 'date' && donnees[c.name] ? new Date(donnees[c.name]).toLocaleDateString('fr-FR') : donnees[c.name]}</dd></div>
          {/each}
          <div><dt>Pièces</dt><dd>{pieces.filter(Boolean).length} / {service.pieces.length} jointe(s)</dd></div>
          <div><dt>Retrait</dt><dd>{retrait}</dd></div>
          <div><dt>Paiement</dt><dd class="tnum">{service.montant ? `${fcfa(total)} · ${paiement === 'Au guichet' ? 'au guichet' : 'payé ' + paiement}` : 'Gratuit'}</dd></div>
        </dl>
        <label class="check">
          <input type="checkbox" bind:checked={accepte} />
          <span>Je certifie l’exactitude des informations fournies. Toute fausse déclaration est passible de poursuites.</span>
        </label>
        {#if errors.accepte}<p class="error-text">{errors.accepte}</p>{/if}
      {/if}
    </div>

    <div class="nav">
      {#if step > 0}<button class="btn btn-ghost" onclick={prev}><Icon name="arrowLeft" size={18} /> Retour</button>{:else}<a class="btn btn-ghost" href={`/services/${service.id}`}>Annuler</a>{/if}
      {#if step < ETAPES.length - 1}
        <button class="btn btn-primary" onclick={next}>Continuer <Icon name="arrowRight" size={18} /></button>
      {:else}
        <button class="btn btn-primary" onclick={envoyer} disabled={sending}>{sending ? 'Envoi…' : 'Envoyer ma demande'}</button>
      {/if}
    </div>
    <p class="caption center saved"><Icon name="shield" size={14} /> Brouillon enregistré sur votre téléphone à chaque étape.</p>
  </div>
{/if}

<style>
  .upload-control {display:inline-flex;align-items:center;gap:8px;border:1px solid #17523f;border-bottom:3px solid #17523f;background:#edf4ef;color:#124c39;min-height:44px;padding:8px 12px;font-size:1rem;font-weight:600;cursor:pointer}
  .upload-control:focus-within {outline:2px solid #17523f;outline-offset:3px}
  .steps {
    list-style: none;
    padding: 0;
    margin: 0 0 16px;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 4px;
  }
  .steps li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    position: relative;
  }
  .steps li:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 13px;
    left: calc(50% + 16px);
    right: calc(-50% + 16px);
    height: 2px;
    background: var(--hairline);
  }
  .steps li.done:not(:last-child)::after {
    background: var(--primary);
  }
  .steps .n {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 13px;
    background: var(--canvas-soft);
    border: 1px solid var(--hairline);
    color: var(--ink-mute);
  }
  .steps .now .n {
    background: var(--primary);
    border-color: var(--primary);
    color: #fff;
    box-shadow: 0 0 0 4px var(--primary-tint);
  }
  .steps .done .n {
    background: var(--primary);
    border-color: var(--primary);
    color: #fff;
  }
  .steps .l {
    font-size: 11.5px;
    color: var(--ink-mute);
  }
  .steps .now .l {
    color: var(--ink);
    font-weight: 500;
  }
  .panel {
    padding: 20px;
  }
  @media (min-width: 768px) {
    .panel {
      padding: 32px;
    }
  }
  .panel > .caption {
    margin: 6px 0 0;
  }
  .fields {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
    margin-top: 18px;
  }
  @media (min-width: 560px) {
    .fields {
      grid-template-columns: 1fr 1fr;
    }
    .full {
      grid-column: 1 / -1;
    }
  }
  .tel {
    display: flex;
  }
  .cc {
    display: grid;
    place-items: center;
    padding: 0 12px;
    border: 1px solid var(--hairline-input);
    border-right: 0;
    border-radius: var(--r-sm) 0 0 var(--r-sm);
    background: var(--canvas-soft);
    font-size: 15px;
    color: var(--ink-2);
  }
  .tel .input {
    border-radius: 0 var(--r-sm) var(--r-sm) 0;
  }
  .me {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 16px;
    padding: 12px;
    border-radius: var(--r-md);
    background: var(--canvas-soft);
  }
  .me b {
    font-weight: 500;
  }
  .me p {
    margin: 0;
  }
  .me .pill {
    margin-left: auto;
  }
  .av {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, var(--primary), var(--ruby));
    color: #fff;
    font-weight: 600;
    font-size: 14px;
  }
  .hint-box {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    margin-top: 16px;
    padding: 12px 14px;
    border-radius: var(--r-md);
    background: var(--info-bg);
    color: var(--ink-2);
    font-size: 14px;
  }
  .hint-box :global(.ico) {
    color: var(--info);
    margin-top: 1px;
  }
  .hint-box.free {
    background: var(--success-bg);
  }
  .hint-box.free :global(.ico) {
    color: var(--success);
  }
  .up-list {
    list-style: none;
    padding: 0;
    margin: 16px 0 0;
    display: grid;
    gap: 10px;
  }
  .up-list li {
    padding: 14px;
    border: 1px dashed var(--hairline-input);
    border-radius: var(--r-md);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .up-list li.ok {
    border-style: solid;
    border-color: #bfe8d5;
    background: #f6fcf9;
  }
  .up-txt {
    display: flex;
    gap: 10px;
    font-size: 14px;
    line-height: 1.45;
  }
  .up-n {
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--canvas-soft);
    font-size: 12px;
  }
  .req {
    color: var(--danger);
  }
  .up-btns {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
  }
  .up-btns label {
    cursor: pointer;
  }
  .up-file {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--success);
    font-size: 14px;
  }
  .fname {
    color: var(--ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    flex: 1;
    min-width: 0;
  }
  .link {
    border: 0;
    background: none;
    color: var(--primary);
    cursor: pointer;
    font-size: 13.5px;
    padding: 4px;
  }
  .link.demo {
    color: var(--ink-mute);
    text-decoration: underline;
  }
  .total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin: 20px 0 12px;
    padding-top: 16px;
    border-top: 1px solid var(--hairline);
  }
  .total b {
    font-size: 26px;
    font-weight: 300;
    letter-spacing: -0.6px;
  }
  .pays {
    display: grid;
    gap: 8px;
    grid-template-columns: 1fr 1fr;
  }
  .pay {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--hairline);
    border-radius: var(--r-md);
    background: #fff;
    cursor: pointer;
    font-size: 14px;
    text-align: left;
    line-height: 1.2;
  }
  .pay[aria-checked='true'] {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(83, 58, 253, 0.12);
  }
  .logo {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    display: grid;
    place-items: center;
    color: #fff;
    font-size: 11px;
    font-weight: 700;
  }
  .radio {
    margin-left: auto;
    flex-shrink: 0;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    border: 1.5px solid var(--hairline-input);
  }
  .pay[aria-checked='true'] .radio {
    border: 5px solid var(--primary);
  }
  .mm {
    margin-top: 12px;
    padding: 16px;
    background: var(--canvas-soft);
    border: 0;
  }
  .paid {
    display: flex;
    gap: 10px;
    align-items: center;
    color: var(--success);
    font-size: 14.5px;
  }
  .paid span {
    color: var(--ink);
  }
  .pending {
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }
  .pending b {
    font-weight: 500;
  }
  .pending p {
    margin: 4px 0 0;
  }
  .spin {
    flex-shrink: 0;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 3px solid var(--primary-tint);
    border-top-color: var(--primary);
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  .center {
    text-align: center;
    margin-top: 10px;
  }
  .recap {
    margin: 16px 0;
    border: 1px solid var(--hairline);
    border-radius: var(--r-md);
    overflow: hidden;
  }
  .recap div,
  .r-rows div {
    display: grid;
    grid-template-columns: 120px 1fr;
    gap: 12px;
    padding: 10px 14px;
    font-size: 14px;
  }
  .recap div:nth-child(odd) {
    background: var(--canvas-soft);
  }
  dt {
    color: var(--ink-mute);
  }
  dd {
    margin: 0;
    word-break: break-word;
  }
  .check {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    font-size: 14px;
    cursor: pointer;
  }
  .check input {
    width: 20px;
    height: 20px;
    margin-top: 1px;
    accent-color: var(--primary);
    flex-shrink: 0;
  }
  .nav {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    margin-top: 16px;
  }
  .nav .btn-primary {
    flex: 1;
    max-width: 280px;
    margin-left: auto;
  }
  .saved {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
  }
  .done {
    text-align: center;
    max-width: 520px;
    margin: 0 auto;
  }
  .ok-ico {
    display: inline-grid;
    place-items: center;
    width: 76px;
    height: 76px;
    border-radius: 50%;
    background: var(--success-bg);
    color: var(--success);
    margin-bottom: 14px;
    animation: pop 0.5s cubic-bezier(0.2, 1.4, 0.4, 1) both;
  }
  @keyframes pop {
    from {
      transform: scale(0.5);
      opacity: 0;
    }
  }
  .done > p {
    margin: 10px 0 0;
  }
  .receipt {
    text-align: left;
    margin-top: 24px;
    padding: 20px;
  }
  .r-top {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: center;
    padding-bottom: 14px;
    border-bottom: 1px dashed var(--hairline-input);
  }
  .r-top p {
    margin: 0;
  }
  .ref {
    white-space: nowrap;
    font-size: clamp(19px, 5.6vw, 24px);
    font-weight: 400;
    letter-spacing: -0.4px;
    color: var(--primary);
  }
  .r-rows {
    margin: 8px 0 0;
  }
  .r-rows div {
    padding: 8px 0;
    grid-template-columns: 110px 1fr;
  }
  .r-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 10px;
    padding-top: 14px;
    border-top: 1px solid var(--hairline);
  }
  .done-ctas {
    display: grid;
    gap: 10px;
    margin-top: 20px;
  }
</style>
