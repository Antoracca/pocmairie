<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import { currentUser, listNotifs, markAllRead, relatif, type Notification } from '../lib/store';
  let items: Notification[] = $state([]);
  let ready = $state(false);
  let logged = $state(false);
  onMount(() => {
    const u = currentUser();
    logged = !!u;
    if (u) {
      items = listNotifs(u.id);
      setTimeout(() => markAllRead(u.id), 1500);
    }
    ready = true;
  });
</script>

{#if ready && !logged}
  <p class="mute"><a href="/connexion?next=/mon-espace/notifications">Connectez-vous</a> pour voir vos notifications.</p>
{:else if ready}
  <ul class="nl">
    {#each items as n (n.id)}
      <li class:unread={!n.lu}>
        <span class="ic" class:sms={n.canal === 'sms'}><Icon name={n.canal === 'sms' ? 'message' : 'bell'} size={18} /></span>
        <div>
          <p class="t">{n.titre} <span class="caption">· {n.canal === 'sms' ? 'SMS' : 'Portail'} · {relatif(n.date)}</span></p>
          <p class="m">{n.message}</p>
          {#if n.lien}<a href={n.lien} class="link-arrow">Voir le dossier</a>{/if}
        </div>
      </li>
    {:else}
      <li><p class="mute">Aucune notification.</p></li>
    {/each}
  </ul>
{/if}

<style>
  .nl { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; }
  li { display: flex; gap: 12px; padding: 14px; border: 1px solid var(--hairline); border-radius: var(--r-lg); background: #fff; }
  li.unread { border-color: var(--primary-subdued); background: #fbfaff; }
  .ic { flex-shrink: 0; width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; background: var(--primary-tint); color: var(--primary); }
  .ic.sms { background: var(--success-bg); color: var(--success); }
  p { margin: 0; }
  .t { font-weight: 500; font-size: 14.5px; }
  .m { margin-top: 3px; font-size: 14px; color: var(--ink-2); }
  .link-arrow { margin-top: 6px; font-size: 13.5px; }
</style>
