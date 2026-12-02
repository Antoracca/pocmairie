<script lang="ts">
  import { renderSVG } from 'uqr';
  let { value, size = 132 }: { value: string; size?: number } = $props();
  let svg = $derived(renderSVG(value, { ecc: 'M', border: 1, pixelSize: 4, blackColor: '#0d253d', whiteColor: '#ffffff' }));
</script>

<div class="qr" style="width:{size}px;height:{size}px">{@html svg}</div>

<style>
  .qr :global(svg) { width: 100%; height: 100%; display: block; }
  .qr { border-radius: 8px; overflow: hidden; background: #fff; }
</style>
