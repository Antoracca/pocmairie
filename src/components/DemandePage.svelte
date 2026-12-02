<script lang="ts">
  import { onMount } from 'svelte';
  import DemandeDetail from './DemandeDetail.svelte';
  import { getDemande, currentUser, type Demande } from '../lib/store';
  let d: Demande | null = $state(null);
  let ready = $state(false);
  let own = $state(false);
  onMount(() => {
    const ref = new URLSearchParams(location.search).get('ref') ?? '';
    d = getDemande(ref);
    own = !!d && d.userId === currentUser()?.id;
    ready = true;
  });
</script>

{#if !ready}
  <div class="skeleton" style="height:420px"></div>
{:else if d}
  <DemandeDetail bind:d showPrivate={own} />
{:else}
  <p class="mute">Dossier introuvable. <a href="/mon-espace">Retour à mon espace</a></p>
{/if}
