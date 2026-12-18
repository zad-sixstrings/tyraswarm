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
  <h1 class="brand">
    <svg class="sigil" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 2c3 5 9 7 13 7-2 4-3 9-1 14-5-1-9 1-12 7-3-6-7-8-12-7 2-5 1-10-1-14 4 0 10-2 13-7z" />
      <circle cx="16" cy="16" r="3.2" />
    </svg>
    TyraSwarm
  </h1>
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
    gap: 2rem;
    padding: 0.7rem 1.5rem;
    border-bottom: 1px solid rgba(92, 51, 102, 0.55);
    background: linear-gradient(180deg, rgba(23, 11, 29, 0.96), rgba(23, 11, 29, 0.82));
    backdrop-filter: blur(14px) saturate(1.2);
    box-shadow: 0 12px 30px -24px rgba(0, 0, 0, 0.9);
    position: sticky;
    top: 0;
    z-index: 10;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    font-size: var(--step-1);
    font-weight: 800;
    letter-spacing: 0.01em;
    color: var(--bone);
    white-space: nowrap;
  }
  .sigil {
    width: 1.6rem;
    height: 1.6rem;
    flex: none;
  }
  .sigil path {
    fill: var(--chitin-raised);
    stroke: var(--bone-dim);
    stroke-width: 1.2;
    stroke-linejoin: round;
  }
  .sigil circle {
    fill: var(--synapse);
    filter: drop-shadow(0 0 3px var(--synapse));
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
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--step-1);
    letter-spacing: -0.01em;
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
    text-shadow: 0 0 14px rgba(185, 160, 255, 0.45);
  }
  .res-mutagen .count {
    color: var(--sinew-bright);
  }
  .fill {
    grid-column: 1 / -1;
    height: 3px;
    margin-top: 4px;
    border-radius: 2px;
    background: linear-gradient(to right, var(--synapse) calc(var(--fill) * 100%), var(--chitin) 0);
    box-shadow: 0 0 8px -2px rgba(185, 160, 255, 0.6);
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
