<script lang="ts">
  import { getGame, ui } from '../store.svelte';
  import { fmt, fmtInt } from '../engine/format';

  const RESOURCES = ['meat', 'larva', 'territory', 'energy', 'mutagen'];

  let items = $derived.by(() => {
    ui.t;
    ui.gen;
    const g = getGame();
    return RESOURCES.map((n) => g.unit(n))
      .filter((u) => u.isVisible())
      .map((u) => {
        const cap = u.capValue();
        return {
          name: u.name,
          label: u.plural,
          count: fmtInt(u.count()),
          rate: u.velocity().isZero() ? '' : `+${fmt(u.velocity())}/s`,
          fill: cap ? Math.min(1, u.count().dividedBy(cap).toNumber()) : null,
          pending: u.name === 'mutagen' ? g.unit('premutagen').count() : null,
        };
      });
  });
</script>

<header class="bar">
  <h1 class="brand">TyraSwarm</h1>
  <ul class="resources">
    {#each items as r (r.name)}
      <li class="res res-{r.name}">
        <span class="count num">{r.count}</span>
        <span class="label">{r.label}</span>
        {#if r.rate}<span class="rate num">{r.rate}</span>{/if}
        {#if r.pending && r.pending.greaterThan(0)}<span class="rate num">+{fmtInt(r.pending)} unabsorbed</span>{/if}
        {#if r.fill !== null}
          <span class="fill" style:--fill={r.fill} title="{Math.floor(r.fill * 100)}% of maximum"></span>
        {/if}
      </li>
    {/each}
  </ul>
  <nav class="menu">
    <button class="btn quiet" onclick={() => (ui.modal = 'achievements')}>Achievements</button>
    <button class="btn quiet" onclick={() => (ui.modal = 'options')}>Options</button>
  </nav>
</header>

<style>
  .bar {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    padding: 0.75rem 1.5rem;
    border-bottom: 1px solid var(--chitin);
    background: rgba(17, 8, 19, 0.97);
    position: sticky;
    top: 0;
    z-index: 10;
  }
  .brand {
    font-size: var(--step-1);
    font-weight: 800;
    letter-spacing: 0.02em;
    color: var(--bone);
    white-space: nowrap;
  }
  .resources {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1.75rem;
    list-style: none;
    margin: 0;
    padding: 0;
    flex: 1;
  }
  .res {
    display: grid;
    grid-template-columns: auto auto;
    column-gap: 0.4rem;
    align-items: baseline;
    position: relative;
  }
  .count {
    font-weight: 700;
    font-size: var(--step-1);
  }
  .label {
    color: var(--bone-dim);
  }
  .rate {
    grid-column: 1 / -1;
    font-size: var(--step--1);
    color: var(--bone-faint);
    line-height: 1.2;
  }
  .res-energy .count {
    color: var(--synapse);
  }
  .fill {
    grid-column: 1 / -1;
    height: 3px;
    margin-top: 3px;
    border-radius: 2px;
    background: linear-gradient(to right, var(--synapse) calc(var(--fill) * 100%), var(--chitin) 0);
  }
  .menu {
    display: flex;
    gap: 0.25rem;
  }
  @media (max-width: 720px) {
    .bar {
      flex-wrap: wrap;
      gap: 0.5rem 1rem;
      padding: 0.6rem 1rem;
    }
    .resources {
      order: 3;
      flex-basis: 100%;
      gap: 0.3rem 1.1rem;
    }
    .count {
      font-size: var(--step-0);
    }
    .menu {
      margin-left: auto;
    }
  }
</style>
