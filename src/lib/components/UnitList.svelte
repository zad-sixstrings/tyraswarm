<script lang="ts">
  import { buyUnitMax, getGame, markSeen, ui } from '../store.svelte';
  import { fmt, fmtInt } from '../engine/format';
  import { TAB_BLURBS, TAB_NAMES, title, visibleUnits } from '../view';

  let rows = $derived.by(() => {
    ui.t;
    ui.gen;
    const g = getGame();
    const tab = g.tabsByName[ui.tab];
    if (!tab) return [];
    return visibleUnits(tab).map((u) => {
      const prod = Object.entries(u.totalProduction())[0];
      const target = prod ? g.unit(prod[0]) : null;
      return {
        unit: u,
        name: u.name,
        title: title(u),
        count: fmtInt(u.count()),
        makes: prod && !prod[1].isZero() ? `${fmt(prod[1])} ${target!.plural}/s` : '',
        gaining: u.velocity().isZero() ? '' : `+${fmt(u.velocity())}/s`,
        buyable: u.isBuyButtonVisible(),
        max: u.isBuyButtonVisible() ? u.maxCostMet() : null,
        upgradable: u.isNewlyUpgradable(),
        fresh: !!ui.fresh[u.name],
        pulse: ui.pulse[u.name] ?? 0,
      };
    });
  });

  function select(name: string) {
    ui.selected = name;
    markSeen(name);
  }
</script>

<section class="list" aria-label="{TAB_NAMES[ui.tab]} organisms">
  <header>
    <h2>{TAB_NAMES[ui.tab]}</h2>
    <p>{TAB_BLURBS[ui.tab]}</p>
  </header>
  <ol>
    {#each rows as r (r.name)}
      <li class:affordable={r.max && r.max.greaterThan(0)} class:selected={ui.selected === r.name} class:upgradable={r.upgradable}>
        <span class="node" aria-hidden="true"></span>
        <div
          class="row"
          class:selected={ui.selected === r.name}
          class:affordable={r.max && r.max.greaterThan(0)}
        >
          <button class="pick" onclick={() => select(r.name)} aria-current={ui.selected === r.name}>
            <span class="name">
              {r.title}
              {#if r.fresh}<span class="fresh">new</span>{/if}
              {#if r.upgradable}<span class="evolve" title="An adaptation is ready">●<span class="visually-hidden"> adaptation ready</span></span>{/if}
            </span>
            <span class="count num">
              {#key r.pulse}<span class:throb={r.pulse > 0}>{r.count}</span>{/key}
            </span>
            <span class="sub num">
              {#if r.makes}makes {r.makes}{/if}
              {#if r.makes && r.gaining}<span class="sep" aria-hidden="true">/</span>{/if}
              {#if r.gaining}{r.gaining}{/if}
            </span>
          </button>
          {#if r.buyable}
            <button
              class="btn quick"
              disabled={!r.max || r.max.isZero()}
              onclick={() => buyUnitMax(r.unit)}
              title="Spawn as many as you can afford"
            >
              {#if r.max && r.max.greaterThan(0)}+{fmtInt(r.max)}{:else}+0{/if}
            </button>
          {/if}
        </div>
      </li>
    {/each}
  </ol>
</section>

<style>
  header {
    margin-bottom: 1.1rem;
  }
  h2 {
    font-size: var(--step-3);
    font-weight: 800;
    letter-spacing: -0.015em;
  }
  header p {
    color: var(--bone-dim);
    max-width: 46ch;
    margin-top: 0.35rem;
    font-size: var(--step--1);
  }
  /* The feeding chain is a spine: each tier hangs off it as a node,
     the higher tiers above the ones they spawn. */
  ol {
    --spine-x: 0.55rem;
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.3rem;
    position: relative;
  }
  ol::before {
    content: '';
    position: absolute;
    left: var(--spine-x);
    top: 1.4rem;
    bottom: 1.4rem;
    width: 2px;
    margin-left: -1px;
    border-radius: 1px;
    background: linear-gradient(180deg, var(--chitin-edge), var(--sinew) 85%, var(--chitin-edge));
    opacity: 0.7;
  }
  li {
    position: relative;
    padding-left: 1.7rem;
  }
  .node {
    position: absolute;
    left: var(--spine-x);
    top: 50%;
    width: 11px;
    height: 11px;
    margin: -5.5px 0 0 -5.5px;
    border-radius: 50%;
    background: var(--void);
    border: 2px solid var(--chitin-edge);
    transition: background 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
  }
  /* a short nerve from the spine to the row */
  .node::after {
    content: '';
    position: absolute;
    left: 100%;
    top: 50%;
    width: 0.6rem;
    height: 1px;
    background: var(--chitin-edge);
  }
  .affordable .node {
    border-color: var(--bone);
    background: var(--bone-dim);
  }
  .upgradable .node {
    box-shadow: 0 0 0 3px rgba(185, 160, 255, 0.3), 0 0 10px var(--synapse);
  }
  .selected .node {
    border-color: var(--sinew-bright);
    background: var(--sinew-bright);
    box-shadow: 0 0 12px rgba(224, 74, 114, 0.7);
  }
  .row {
    display: flex;
    align-items: stretch;
    gap: 0.4rem;
    border-radius: var(--plate);
    border: 1px solid transparent;
    background: rgba(54, 25, 61, 0.28);
    transition: background 120ms ease, border-color 120ms ease;
  }
  .row:hover {
    background: rgba(54, 25, 61, 0.6);
  }
  .row.selected {
    background: linear-gradient(100deg, var(--chitin-raised), rgba(54, 25, 61, 0.55) 70%);
    border-color: var(--chitin-edge);
    box-shadow: var(--carapace-edge);
  }
  .pick {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: baseline;
    gap: 0 1rem;
    text-align: left;
    background: none;
    border: 0;
    padding: 0.6rem 0.4rem 0.6rem 0.9rem;
    border-radius: inherit;
    min-width: 0;
  }
  .name {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--step-0);
    color: var(--bone-dim);
  }
  .affordable .name,
  .selected .name {
    color: var(--bone);
  }
  .evolve {
    color: var(--synapse);
    font-size: 0.6em;
    vertical-align: 0.35em;
    margin-left: 0.3rem;
    text-shadow: 0 0 6px var(--synapse);
  }
  .count {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--step-1);
    letter-spacing: -0.01em;
  }
  .sub {
    grid-column: 1 / -1;
    font-size: var(--step--1);
    color: var(--bone-faint);
    min-height: 1.2em;
  }
  .sep {
    margin: 0 0.35rem;
  }
  .quick {
    align-self: center;
    margin-right: 0.5rem;
    min-width: 4.5rem;
    font-size: var(--step--1);
  }
  .affordable .quick {
    border-color: var(--bone-dim);
  }
  .throb {
    display: inline-block;
    animation: throb 420ms cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  @keyframes throb {
    0% {
      transform: scale(1.25);
      color: var(--bone-bright);
      text-shadow: 0 0 12px var(--sinew-bright);
    }
    100% {
      transform: scale(1);
    }
  }
  .fresh {
    margin-left: 0.4rem;
    padding: 0.05rem 0.4rem;
    border-radius: 6px 2px 6px 2px;
    background: var(--sinew);
    color: var(--bone);
    font-family: var(--font-body);
    font-size: var(--step--1);
    font-weight: 600;
    vertical-align: 0.15em;
  }
</style>
