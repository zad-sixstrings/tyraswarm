<script lang="ts">
  import { getGame, ui } from '../store.svelte';
  import { CODEX, GENOME_ENERGY, WORLD_KINDS, codexDepths, currentWorld, describeModifier, genomeComplete, strandMods } from '../mechanics';

  const SHORT: Record<string, string> = { agri: 'Agri', hive: 'Hive', ice: 'Ice', ocean: 'Ocean', death: 'Death' };

  let v = $derived.by(() => {
    ui.t;
    ui.gen;
    const g = getGame();
    const depths = codexDepths(g);
    const here = currentWorld(g).id;
    const strands = CODEX.map((s) => {
      const depth = depths[s.kind] ?? 0;
      const kind = WORLD_KINDS.find((k) => k.id === s.kind)!.kind;
      return {
        ...s,
        depth,
        here: s.kind === here,
        label: SHORT[s.kind],
        tip: `${s.name}, from ${kind}s. ${depth ? `Depth ${depth}: ${strandMods(s, depth).map(describeModifier).join(', ')}.` : 'Not absorbed yet.'}`,
      };
    });
    const next = strands.find((s) => s.here)!;
    return {
      strands,
      held: strands.filter((s) => s.depth > 0).length,
      complete: genomeComplete(g),
      next,
      nextEffect: strandMods(next, next.depth + 1).map(describeModifier).join(', '),
    };
  });
</script>

<div class="codex">
  <dt>
    {#if v.complete}Genetic codex, genome complete{:else}Genetic codex, {v.held} of {CODEX.length} strands{/if}
  </dt>
  <dd>
    <ol class="strands" aria-label="Strands absorbed">
      {#each v.strands as s (s.kind)}
        <li class:held={s.depth > 0} class:here={s.here} title={s.tip}>
          <span class="name">{s.label}</span>
          {#if s.depth > 1}<span class="depth">{s.depth}</span>{/if}
          <span class="sr">{s.tip}</span>
        </li>
      {/each}
    </ol>
    <p>
      Devouring this world {v.next.depth ? 'deepens' : 'absorbs'} the {v.next.name.toLowerCase()}: {v.nextEffect}, for good{#if !v.complete && v.held === CODEX.length - 1 && !v.next.depth}, and completes the genome ({describeModifier({ target: 'energy', val: GENOME_ENERGY })}){/if}.
    </p>
  </dd>
</div>

<style>
  dt {
    color: var(--bone);
    font-weight: 600;
  }
  dd {
    margin: 0;
    color: var(--bone-faint);
  }
  .strands {
    list-style: none;
    margin: 0.35rem 0 0.4rem;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 3px;
  }
  li {
    position: relative;
    padding: 0.3rem 0.2rem;
    text-align: center;
    border-radius: var(--plate-sm);
    border: 1px solid var(--chitin);
    background: rgba(16, 7, 26, 0.6);
    color: var(--bone-faint);
    font-weight: 600;
    cursor: default;
  }
  li.held {
    border-color: var(--synapse-dim);
    background: linear-gradient(180deg, rgba(185, 156, 255, 0.28), rgba(122, 99, 184, 0.12));
    color: var(--bone);
  }
  li.here:not(.held) {
    border-style: dashed;
    border-color: var(--sinew-bright);
    color: var(--bone-dim);
  }
  li.here.held {
    box-shadow: 0 0 0 1px var(--sinew-bright);
  }
  .depth {
    position: absolute;
    top: -0.45rem;
    right: -0.2rem;
    min-width: 1.1rem;
    padding: 0 0.2rem;
    border-radius: 6px 2px 6px 2px;
    background: var(--synapse);
    color: var(--void-deep);
    font-size: 0.7rem;
    font-weight: 800;
    line-height: 1.1rem;
  }
  p {
    max-width: 40ch;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
