<script lang="ts">
  import type { Snippet } from 'svelte';
  import { onMount } from 'svelte';

  let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet } = $props();
  let dialog: HTMLDialogElement;

  onMount(() => {
    dialog.showModal();
  });
</script>

<dialog bind:this={dialog} onclose={onclose} onclick={(e) => e.target === dialog && dialog.close()}>
  <div class="inner">
    <header>
      <h2>{title}</h2>
      <button class="btn quiet" onclick={() => dialog.close()}>Close</button>
    </header>
    {@render children()}
  </div>
</dialog>

<style>
  dialog {
    width: min(760px, calc(100vw - 2rem));
    max-height: min(86vh, 900px);
    padding: 0;
    border: 1px solid var(--chitin-edge);
    border-radius: 22px 6px 22px 6px;
    background: var(--void);
    color: var(--bone);
    box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.8);
  }
  dialog::backdrop {
    background: rgba(14, 7, 16, 0.85);
  }
  .inner {
    padding: 1.5rem;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }
  h2 {
    font-size: var(--step-3);
    font-weight: 800;
  }
</style>
