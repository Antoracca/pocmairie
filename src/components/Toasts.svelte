<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  type T = { id: number; message: string; tone: string };
  let items: T[] = $state([]);
  let n = 0;
  const icon: Record<string, string> = { success: 'checkCircle', info: 'info', warning: 'alert', danger: 'alert' };
  onMount(() => {
    const h = (e: Event) => {
      const { message, tone } = (e as CustomEvent).detail;
      const id = ++n;
      items = [...items, { id, message, tone }];
      setTimeout(() => (items = items.filter((t) => t.id !== id)), 4200);
    };
    addEventListener('mb:toast', h);
    return () => removeEventListener('mb:toast', h);
  });
</script>

<div class="toast-zone" aria-live="polite">
  {#each items as t (t.id)}
    <div class="toast {t.tone}">
      <Icon name={icon[t.tone] ?? 'info'} size={20} />
      <span>{t.message}</span>
    </div>
  {/each}
</div>

<style>
  .toast {
    pointer-events: auto;
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--ink);
    color: #fff;
    font-size: 14px;
    line-height: 1.4;
    box-shadow: var(--shadow-3);
    animation: fadeUp 0.25s ease both;
  }
  .toast.success :global(.ico) { color: #5fe0a8; }
  .toast.warning :global(.ico) { color: #ffce00; }
  .toast.danger :global(.ico) { color: #ff7d9c; }
  .toast.info :global(.ico) { color: #b9b9f9; }
</style>
