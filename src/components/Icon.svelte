<script lang="ts">
  import { svg } from '../lib/icons';
  let { name, size = 22, class: cls = '' }: { name: string; size?: number; class?: string } = $props();
</script>

<span class="ico {cls}">{@html svg(name, size)}</span>

<style>
  .ico { display: inline-flex; line-height: 0; flex-shrink: 0; }
</style>
