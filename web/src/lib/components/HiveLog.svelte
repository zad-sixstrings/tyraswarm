<script lang="ts">
  import { ui } from '../store.svelte';
</script>

<section class="log" aria-label="The Hive Mind" aria-live="polite">
  <h2>The Hive Mind</h2>
  <ol>
    {#each ui.log.slice(0, 12) as line (line.id)}
      <li class={line.tone}>{line.text}</li>
    {/each}
  </ol>
</section>

<style>
  h2 {
    font-size: var(--step--1);
    font-family: var(--font-body);
    font-weight: 600;
    color: var(--bone-faint);
    margin-bottom: 0.5rem;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.45rem;
    font-size: var(--step--1);
    line-height: 1.4;
    mask-image: linear-gradient(to bottom, black 55%, transparent);
  }
  li {
    color: var(--bone-dim);
    padding-left: 0.7rem;
    border-left: 2px solid var(--chitin-edge);
  }
  li:first-child {
    color: var(--bone);
  }
  .good {
    border-left-color: var(--bone-dim);
  }
  .bad {
    border-left-color: var(--sinew-bright);
  }
  .achievement {
    border-left-color: var(--synapse);
  }
</style>
