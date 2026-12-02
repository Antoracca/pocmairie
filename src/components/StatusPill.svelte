<script lang="ts">
  import { STATUTS, type Statut } from '../lib/store';
  let { statut }: { statut: Statut } = $props();
</script>

<span class="pill pill-dot pill-{STATUTS[statut].tone}">{STATUTS[statut].label}</span>
