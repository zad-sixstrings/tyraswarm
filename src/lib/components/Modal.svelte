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
    background:
      radial-gradient(600px 300px at 0% 0%, rgba(122, 99, 184, 0.16), transparent 70%),
      linear-gradient(180deg, var(--flesh), var(--void));
    color: var(--bone);
    box-shadow:
      var(--carapace-edge),
      0 30px 80px -20px rgba(0, 0, 0, 0.85);
  }
  dialog[open] {
    animation: open 260ms cubic-bezier(0.2, 1.1, 0.4, 1);
  }
  dialog::backdrop {
    background: rgba(16, 7, 26, 0.72);
    backdrop-filter: blur(6px);
  }
  @keyframes open {
    from {
      transform: translateY(10px) scale(0.98);
      opacity: 0;
    }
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
    letter-spacing: -0.015em;
  }
</style>
