<script lang="ts">
  import { getGame, ui } from '../store.svelte';
  import { HIVE_FLEETS, chooseNextFleet, currentFleet, describeModifier, nextFleet } from '../mechanics';

  let v = $derived.by(() => {
    ui.t;
    ui.gen;
    const g = getGame();
    return { current: currentFleet(g)?.id, next: nextFleet(g)?.id };
  });

  function choose(id: string) {
    chooseNextFleet(getGame(), id);
    ui.t++;
  }
</script>

<fieldset>
  <legend>Choose the hive fleet that seeds the next world</legend>
  <p class="hint">Its lineage shapes the whole next swarm. You can choose again on every world.</p>
  <div class="fleets">
    {#each HIVE_FLEETS as f (f.id)}
      <label class:chosen={v.next === f.id}>
        <input type="radio" name="fleet" value={f.id} checked={v.next === f.id} onchange={() => choose(f.id)} />
        <span class="name">{f.name}{#if v.current === f.id}<span class="now"> (this world)</span>{/if}</span>
        <span class="text">{f.text}</span>
        <span class="mods">{f.mods.map(describeModifier).join(', ')}</span>
      </label>
    {/each}
  </div>
</fieldset>

<style>
  fieldset {
    border: 0;
    padding: 0;
    margin: 0;
  }
  legend {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--step-1);
    padding: 0;
  }
  .hint {
    color: var(--bone-faint);
    font-size: var(--step--1);
    margin: 0.25rem 0 0.75rem;
  }
  .fleets {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 0.5rem;
  }
  label {
    display: grid;
    gap: 0.25rem;
    align-content: start;
    padding: 0.75rem 0.85rem;
    border-radius: var(--plate);
    border: 1px solid var(--chitin);
    background: rgba(16, 7, 26, 0.5);
    cursor: pointer;
  }
  label:hover {
    border-color: var(--chitin-edge);
  }
  label.chosen {
    border-color: var(--bone);
    background: var(--chitin);
  }
  label:focus-within {
    outline: 2px solid var(--synapse);
    outline-offset: 2px;
  }
  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  .name {
    font-family: var(--font-display);
    font-weight: 800;
    font-size: var(--step-0);
    letter-spacing: 0.01em;
  }
  .now {
    font-family: var(--font-body);
    font-weight: 500;
    font-size: var(--step--1);
    color: var(--bone-faint);
  }
  .text {
    font-size: var(--step--1);
    color: var(--bone-dim);
  }
  .mods {
    font-size: var(--step--1);
    color: var(--synapse);
    font-weight: 600;
  }
</style>
