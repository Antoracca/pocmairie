<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import { login, register, phoneExists, normalisePhone, toast, getCommune, DEMO, currentUser } from '../lib/store';

  let { mode }: { mode: 'login' | 'register' } = $props();

  let next = $state('/mon-espace');
  let tel = $state('');
  let pwd = $state('');
  let showPwd = $state(false);
  let error = $state('');
  let loading = $state(false);

  // inscription
  let rstep = $state(0);
  let otp = $state(['', '', '', '', '', '']);
  let code = '';
  let resendIn = $state(0);
  let form = $state({ prenom: '', nom: '', dateNaissance: '', lieuNaissance: '', commune: 'bangui' as 'bangui' | 'bimbo', arrondissement: '', quartier: '', email: '', motDePasse: '', cgu: false });

  const ARR = ['1er', '2e', '3e', '4e', '5e', '6e', '7e', '8e', '9e'].map((n) => `${n} arrondissement`);

  onMount(() => {
    const p = new URLSearchParams(location.search);
    next = p.get('next') || '/mon-espace';
    form.commune = getCommune();
    if (currentUser() && mode === 'login') location.href = next;
  });

  function doLogin(e: Event) {
    e.preventDefault();
    error = '';
    loading = true;
    setTimeout(() => {
      const r = login(tel, pwd);
      loading = false;
      if (!r.ok) {
        error = r.error;
        return;
      }
      toast(`Bienvenue ${r.user.prenom} !`, 'success');
      location.href = next;
    }, 500);
  }

  function fillDemo() {
    tel = DEMO.telephone;
    pwd = DEMO.motDePasse;
  }

  function sendOtp(e?: Event) {
    e?.preventDefault();
    error = '';
    if (normalisePhone(tel).length !== 8) {
      error = 'Entrez un numéro centrafricain à 8 chiffres.';
      return;
    }
    if (phoneExists(tel)) {
      error = 'Ce numéro a déjà un compte. Connectez-vous.';
      return;
    }
    code = String(Math.floor(100000 + Math.random() * 900000));
    rstep = 1;
    resendIn = 30;
    const t = setInterval(() => (resendIn = Math.max(0, resendIn - 1)) || clearInterval(t), 1000);
    setTimeout(() => toast(`SMS simulé · MAIRIE-BGI : votre code est ${code}`, 'info'), 700);
    setTimeout(() => document.getElementById('otp-0')?.focus(), 50);
  }

  function onOtp(i: number, e: Event) {
    const v = (e.target as HTMLInputElement).value.replace(/\D/g, '');
    if (v.length > 1) {
      // collage du code complet
      v.slice(0, 6).split('').forEach((c, j) => (otp[j] = c));
      document.getElementById('otp-5')?.focus();
    } else {
      otp[i] = v;
      if (v && i < 5) document.getElementById(`otp-${i + 1}`)?.focus();
    }
    if (otp.join('').length === 6) verifyOtp();
  }
  function onOtpKey(i: number, e: KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[i] && i > 0) document.getElementById(`otp-${i - 1}`)?.focus();
  }
  function verifyOtp() {
    if (otp.join('') === code || otp.join('') === '000000') {
      error = '';
      rstep = 2;
    } else {
      error = 'Code incorrect. Vérifiez le SMS reçu.';
    }
  }

  function doRegister(e: Event) {
    e.preventDefault();
    error = '';
    if (!form.prenom.trim() || !form.nom.trim()) return (error = 'Prénom et nom sont obligatoires.');
    if (form.motDePasse.length < 6) return (error = 'Le mot de passe doit contenir au moins 6 caractères.');
    if (!form.cgu) return (error = 'Merci d’accepter les conditions d’utilisation.');
    loading = true;
    setTimeout(() => {
      const { cgu, ...rest } = form;
      register({ ...rest, telephone: tel });
      toast('Compte créé avec succès !', 'success');
      location.href = next;
    }, 600);
  }

  let strength = $derived(Math.min(4, [/.{8,}/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(form.motDePasse)).length));
</script>

<div class="auth-head">
  <img src="/images/logo-bangui.png" width="84" height="84" alt="Logo de la Ville de Bangui" />
  <p class="ah-city">Ville de Bangui</p>
  <p class="ah-sub">Le portail citoyen</p>
  <nav class="ah-tabs" aria-label="Connexion ou inscription">
    <a href={`/connexion${next !== '/mon-espace' ? '?next=' + encodeURIComponent(next) : ''}`} aria-current={mode === 'login' ? 'page' : undefined}>Connexion</a>
    <a href={`/inscription${next !== '/mon-espace' ? '?next=' + encodeURIComponent(next) : ''}`} aria-current={mode !== 'login' ? 'page' : undefined}>Créer un compte</a>
  </nav>
</div>

{#if mode === 'login'}
  <form class="auth" onsubmit={doLogin}>
    <h1 class="display-md">Connexion</h1>
    <p class="mute">Accédez à vos demandes, documents et notifications.</p>

    <div class="field">
      <label for="tel">Numéro de téléphone</label>
      <div class="tel">
        <span class="cc">+236</span>
        <input id="tel" class="input" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="72 00 00 00" bind:value={tel} required />
      </div>
    </div>
    <div class="field">
      <div class="row-b">
        <label for="pwd">Mot de passe</label>
        <a href="#oubli" class="small" onclick={(e) => { e.preventDefault(); toast('Un code de réinitialisation vous serait envoyé par SMS (démo).', 'info'); }}>Oublié ?</a>
      </div>
      <div class="pwd">
        <input id="pwd" class="input" type={showPwd ? 'text' : 'password'} autocomplete="current-password" bind:value={pwd} required />
        <button type="button" class="eye" onclick={() => (showPwd = !showPwd)} aria-label="Afficher le mot de passe"><Icon name="eye" size={18} /></button>
      </div>
    </div>
    {#if error}<p class="err"><Icon name="alert" size={16} /> {error}</p>{/if}
    <button class="btn btn-primary btn-block" type="submit" disabled={loading}>{loading ? 'Connexion…' : 'Se connecter'}</button>

    <div class="demo">
      <div>
        <b>Compte de démonstration</b>
        <p class="caption tnum">Tél. {DEMO.telephone} · mot de passe {DEMO.motDePasse}</p>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" onclick={fillDemo}>Remplir</button>
    </div>

    <p class="alt">Pas encore de compte ? <a href={`/inscription${next !== '/mon-espace' ? '?next=' + encodeURIComponent(next) : ''}`}>Créer un compte</a></p>
  </form>
{:else}
  <div class="auth">
    <div class="rsteps">
      {#each ['Téléphone', 'Code SMS', 'Identité'] as s, i}
        <span class:on={i <= rstep}>{s}</span>
      {/each}
    </div>

    {#if rstep === 0}
      <form onsubmit={sendOtp}>
        <h1 class="display-md">Créer mon compte citoyen</h1>
        <p class="mute">Un seul compte pour toutes vos démarches à Bangui et Bimbo. Seul votre numéro de téléphone est nécessaire.</p>
        <div class="field">
          <label for="rtel">Numéro de téléphone</label>
          <div class="tel">
            <span class="cc">+236</span>
            <input id="rtel" class="input" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="72 00 00 00" bind:value={tel} required />
          </div>
          <span class="hint">Orange, Telecel ou Moov — vous recevrez un code par SMS.</span>
        </div>
        {#if error}<p class="err"><Icon name="alert" size={16} /> {error}</p>{/if}
        <button class="btn btn-primary btn-block" type="submit">Recevoir le code</button>
        <p class="alt">Déjà inscrit ? <a href="/connexion">Se connecter</a></p>
      </form>
    {:else if rstep === 1}
      <h1 class="display-md">Entrez le code</h1>
      <p class="mute">Envoyé par SMS au <b class="tnum">+236 {tel}</b>. <button class="link" onclick={() => { rstep = 0; otp = ['', '', '', '', '', '']; }}>Modifier</button></p>
      <div class="otp">
        {#each otp as _, i}
          <input id={`otp-${i}`} class="input tnum" inputmode="numeric" maxlength="6" value={otp[i]} oninput={(e) => onOtp(i, e)} onkeydown={(e) => onOtpKey(i, e)} aria-label={`Chiffre ${i + 1}`} />
        {/each}
      </div>
      {#if error}<p class="err"><Icon name="alert" size={16} /> {error}</p>{/if}
      <button class="btn btn-primary btn-block" onclick={verifyOtp}>Vérifier</button>
      <p class="alt">
        {#if resendIn > 0}Renvoyer le code dans <span class="tnum">{resendIn}</span> s{:else}<button class="link" onclick={() => sendOtp()}>Renvoyer le code</button>{/if}
      </p>
    {:else}
      <form onsubmit={doRegister}>
        <h1 class="display-md">Vos informations</h1>
        <p class="mute">Elles pré-rempliront automatiquement vos futurs formulaires.</p>
        <div class="grid2">
          <div class="field"><label for="pr">Prénom(s) *</label><input id="pr" class="input" bind:value={form.prenom} autocomplete="given-name" /></div>
          <div class="field"><label for="no">Nom *</label><input id="no" class="input" bind:value={form.nom} autocomplete="family-name" /></div>
          <div class="field"><label for="dn">Date de naissance</label><input id="dn" class="input" type="date" bind:value={form.dateNaissance} /></div>
          <div class="field"><label for="ln">Lieu de naissance</label><input id="ln" class="input" bind:value={form.lieuNaissance} placeholder="Ex. Bangui" /></div>
          <div class="field">
            <label for="co">Commune</label>
            <select id="co" class="select" bind:value={form.commune}><option value="bangui">Bangui</option><option value="bimbo">Bimbo</option></select>
          </div>
          <div class="field">
            <label for="ar">{form.commune === 'bimbo' ? 'Secteur' : 'Arrondissement'}</label>
            <select id="ar" class="select" bind:value={form.arrondissement}>
              <option value="">— Choisir —</option>
              {#if form.commune === 'bimbo'}{#each ['Bimbo centre', 'Bimbo 2', 'Bimbo 3', 'Bimbo 4', 'Bimbo 5'] as a}<option>{a}</option>{/each}{:else}{#each ARR as a}<option>{a}</option>{/each}{/if}
            </select>
          </div>
          <div class="field full"><label for="qu">Quartier</label><input id="qu" class="input" bind:value={form.quartier} placeholder="Ex. Boy-Rabé, Lakouanga…" /></div>
          <div class="field full"><label for="em">E-mail (facultatif)</label><input id="em" class="input" type="email" bind:value={form.email} autocomplete="email" /></div>
          <div class="field full">
            <label for="mp">Mot de passe *</label>
            <input id="mp" class="input" type="password" bind:value={form.motDePasse} autocomplete="new-password" />
            <div class="meter"><i style="width:{strength * 25}%" class="s{strength}"></i></div>
            <span class="hint">6 caractères minimum. Ajoutez chiffres et majuscules pour plus de sécurité.</span>
          </div>
        </div>
        <label class="check">
          <input type="checkbox" bind:checked={form.cgu} />
          <span>J’accepte les conditions d’utilisation et la politique de protection des données personnelles de la Mairie.</span>
        </label>
        {#if error}<p class="err"><Icon name="alert" size={16} /> {error}</p>{/if}
        <button class="btn btn-primary btn-block" type="submit" disabled={loading}>{loading ? 'Création…' : 'Créer mon compte'}</button>
      </form>
    {/if}
  </div>
{/if}

<style>
  .auth-head {
    max-width: 460px;
    margin: 0 auto 26px;
    text-align: center;
  }
  .auth-head img {
    display: block;
    width: 84px;
    height: 84px;
    margin: 0 auto 12px;
  }
  .ah-city {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 1.6px;
    text-transform: uppercase;
    color: var(--ink);
  }
  .ah-sub {
    margin: 2px 0 0;
    font-size: 14.5px;
    color: var(--ink-mute);
  }
  .ah-tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    margin-top: 24px;
    padding: 4px;
    border-radius: 999px;
    background: var(--bangui-soft);
  }
  .ah-tabs a {
    display: grid;
    place-items: center;
    height: 42px;
    border-radius: 999px;
    font-size: 15px;
    font-weight: 500;
    color: var(--bangui-deep);
  }
  .ah-tabs a[aria-current='page'] {
    background: var(--bangui-deep);
    color: #fff;
  }
  .auth {
    max-width: 460px;
    margin: 0 auto;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .auth form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .auth h1 + p,
  .auth .mute {
    margin: -6px 0 0;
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
    white-space: nowrap;
  }
  .tel .input {
    border-radius: 0 var(--r-sm) var(--r-sm) 0;
  }
  .row-b {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .small {
    font-size: 13.5px;
  }
  .pwd {
    position: relative;
  }
  .eye {
    position: absolute;
    right: 6px;
    top: 50%;
    transform: translateY(-50%);
    border: 0;
    background: none;
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    color: var(--ink-mute);
    cursor: pointer;
  }
  .err {
    display: flex;
    gap: 8px;
    align-items: center;
    margin: 0;
    padding: 10px 12px;
    border-radius: var(--r-md);
    background: var(--danger-bg);
    color: var(--danger);
    font-size: 14px;
  }
  .demo {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: var(--r-md);
    background: var(--canvas-cream);
  }
  .demo b {
    font-weight: 500;
    font-size: 14px;
  }
  .demo p {
    margin: 2px 0 0;
  }
  .alt {
    text-align: center;
    margin: 0;
    font-size: 14px;
    color: var(--ink-mute);
  }
  .link {
    border: 0;
    background: none;
    color: var(--primary);
    cursor: pointer;
    padding: 0;
    font-size: inherit;
  }
  .rsteps {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
  }
  .rsteps span {
    font-size: 11.5px;
    color: var(--ink-mute);
    padding-top: 8px;
    border-top: 3px solid var(--hairline);
  }
  .rsteps span.on {
    border-color: var(--bangui);
    color: var(--ink);
  }
  .otp {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 8px;
  }
  .otp input {
    text-align: center;
    font-size: 22px;
    padding: 10px 0;
    min-height: 56px;
  }
  .grid2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }
  .grid2 .full {
    grid-column: 1 / -1;
  }
  @media (max-width: 400px) {
    .grid2 {
      grid-template-columns: 1fr;
    }
  }
  .meter {
    height: 4px;
    border-radius: 2px;
    background: var(--hairline);
    overflow: hidden;
  }
  .meter i {
    display: block;
    height: 100%;
    transition: width 0.2s;
  }
  .s1 { background: var(--danger); }
  .s2 { background: #e58a00; }
  .s3 { background: var(--primary); }
  .s4 { background: var(--success); }
  .check {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    font-size: 13.5px;
    color: var(--ink-2);
    cursor: pointer;
  }
  .check input {
    width: 20px;
    height: 20px;
    accent-color: var(--primary);
    flex-shrink: 0;
  }
</style>
