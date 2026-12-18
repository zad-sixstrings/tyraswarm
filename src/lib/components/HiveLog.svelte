<script lang="ts">
  import { ui } from '../store.svelte';

  let list: HTMLOListElement | undefined = $state();
  // fade the bottom edge only while there are older entries hidden below it
  let more = $state(false);

  function measure() {
    if (list) more = list.scrollTop + list.clientHeight < list.scrollHeight - 1;
  }

  $effect(() => {
    void ui.log.length;
    measure();
  });

  $effect(() => {
    if (!list) return;
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  });
</script>

<section class="log" aria-label="The Hive Mind" aria-live="polite">
  <h2>The Hive Mind</h2>
  <ol bind:this={list} class:more onscroll={measure}>
    {#each ui.log as line (line.id)}
      <li class={line.tone}>{line.text}</li>
    {/each}
  </ol>
</section>

<style>
  .log {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  h2 {
    font-size: var(--step-0);
    font-weight: 700;
    color: var(--synapse);
    margin-bottom: 0.5rem;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0 0.25rem 0 0;
    display: grid;
    align-content: start;
    gap: 0.45rem;
    font-size: var(--step--1);
    line-height: 1.4;
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  ol.more {
    mask-image: linear-gradient(to bottom, black calc(100% - 2.5rem), transparent);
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
