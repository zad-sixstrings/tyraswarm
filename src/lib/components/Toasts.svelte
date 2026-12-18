<script lang="ts">
  import { ui } from '../store.svelte';
</script>

<div class="toasts" aria-live="polite">
  {#each ui.toasts as t (t.id)}
    <div class="toast" class:unlock={t.kind !== 'Achievement'} role="status">
      <div>
        <p class="kind">{t.kind}</p>
        <p class="title">{t.title}</p>
        <p class="body">{t.body}</p>
      </div>
      {#if t.points}<p class="pts num">+{t.points}</p>{/if}
    </div>
  {/each}
</div>

<style>
  .toasts {
    position: fixed;
    right: 1.25rem;
    bottom: 1.25rem;
    display: grid;
    gap: 0.5rem;
    z-index: 50;
    pointer-events: none;
  }
  .toast {
    display: flex;
    gap: 1.25rem;
    align-items: center;
    min-width: 260px;
    padding: 0.8rem 1.1rem;
    border-radius: var(--plate);
    background: linear-gradient(160deg, var(--chitin-raised), var(--flesh));
    border: 1px solid var(--synapse-dim);
    box-shadow:
      var(--carapace-edge),
      0 18px 40px -18px rgba(0, 0, 0, 0.9),
      0 0 30px -10px var(--synapse);
    animation: arrive 360ms cubic-bezier(0.2, 1.2, 0.4, 1);
  }
  .kind {
    font-size: var(--step--1);
    color: var(--synapse);
  }
  /* unlocks are flesh, achievements are psychic */
  .toast.unlock {
    border-color: var(--sinew-bright);
    box-shadow: 0 0 30px -10px var(--sinew-bright);
  }
  .toast.unlock .kind {
    color: var(--sinew-bright);
  }
  .body {
    max-width: 34ch;
  }
  .title {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--step-1);
  }
  .body {
    font-size: var(--step--1);
    color: var(--bone-dim);
  }
  .pts {
    margin-left: auto;
    font-family: var(--font-display);
    font-weight: 800;
    font-size: var(--step-3);
    color: var(--synapse);
  }
  @keyframes arrive {
    from {
      transform: translateY(12px) scale(0.96);
      opacity: 0;
    }
  }
</style>
